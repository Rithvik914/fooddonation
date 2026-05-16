const Donation = require('../models/Donation');
const User = require('../models/User');

// Helper: determine priority
function computePriority(quantity, expiryTime) {
  const HIGH = 'High Urgency';
  const NORMAL = 'Normal';
  if (quantity > 100) return HIGH;
  if (!expiryTime) return NORMAL;
  const now = new Date();
  const expiry = new Date(expiryTime);
  const diffHours = (expiry - now) / (1000 * 60 * 60);
  if (diffHours <= 6) return HIGH; // near expiry
  return NORMAL;
}

async function expireStaleDonations() {
  const now = new Date();
  await Donation.updateMany(
    { status: 'Available', expiryTime: { $lte: now } },
    { $set: { status: 'Expired' } }
  );
}

function sortBySoonestExpiry(a, b) {
  const aExpiry = a.expiryTime ? new Date(a.expiryTime).getTime() : Number.POSITIVE_INFINITY;
  const bExpiry = b.expiryTime ? new Date(b.expiryTime).getTime() : Number.POSITIVE_INFINITY;
  return aExpiry - bExpiry || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

function normalizeStatus(status) {
  return (status || '').toString().trim().toLowerCase();
}

function getAvailableQuantity(donation) {
  const remaining = Number(donation.remainingQuantity);
  if (!Number.isNaN(remaining)) return remaining;
  return Number(donation.quantity);
}

exports.addDonation = async (req, res) => {
  try {
    const { foodType, quantity, unit, location, pickupTime, expiryTime, donorName, donorPhone } = req.body;
    if (!unit) {
      return res.status(400).json({ message: 'Unit is required' });
    }
    const allowedUnits = ['Pieces', 'Packets', 'Litres'];
    if (!allowedUnits.includes(unit)) {
      return res.status(400).json({ message: 'Invalid unit' });
    }
    // Validate donor phone (if provided either in body or user profile)
    const phoneToCheck = donorPhone || (req.user && req.user.phone) || null;
    if (phoneToCheck) {
      const digits = phoneToCheck.toString().replace(/\D/g, '');
      if (digits.length !== 10) return res.status(400).json({ message: 'Enter Valid Number' });
    }
    const priority = computePriority(quantity, expiryTime);
    const donation = new Donation({
      donor: req.user._id,
      donorName: donorName || req.user.name,
      donorPhone: donorPhone || req.user.phone || null,
      foodType,
      quantity,
      remainingQuantity: quantity,
      unit,
      location,
      pickupTime,
      expiryTime,
      priority,
    });
    await donation.save();
    res.json(donation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDonations = async (req, res) => {
  try {
    await expireStaleDonations();
    const { role } = req.user;
    const { priority, emergency, minQuantity, maxQuantity, location, pickupDate } = req.query;

    const applyQueryFilters = (donations) => {
      let filtered = donations;

      if (priority) {
        filtered = filtered.filter(d => d.priority === priority);
      }

      if (emergency === 'true' || emergency === '1') {
        filtered = filtered.filter(d => d.priority === 'High Urgency');
      }

      if (minQuantity !== undefined && minQuantity !== '') {
        const min = Number(minQuantity);
        if (!Number.isNaN(min)) {
          filtered = filtered.filter(d => getAvailableQuantity(d) >= min);
        }
      }

      if (maxQuantity !== undefined && maxQuantity !== '') {
        const max = Number(maxQuantity);
        if (!Number.isNaN(max)) {
          filtered = filtered.filter(d => getAvailableQuantity(d) <= max);
        }
      }

      if (location) {
        const normalized = location.toString().trim().toLowerCase();
        filtered = filtered.filter(d => (d.location || '').toLowerCase().includes(normalized));
      }

      if (pickupDate) {
        const targetDate = new Date(pickupDate);
        if (!Number.isNaN(targetDate.getTime())) {
          const start = new Date(targetDate);
          start.setHours(0, 0, 0, 0);
          const end = new Date(targetDate);
          end.setHours(23, 59, 59, 999);
          filtered = filtered.filter(d => {
            if (!d.pickupTime) return false;
            const pickup = new Date(d.pickupTime).getTime();
            return pickup >= start.getTime() && pickup <= end.getTime();
          });
        }
      }

      return filtered;
    };

    if (role === 'admin') {
      const donations = await Donation.find().populate('donor assignedVolunteer', 'name email role location');
      const filtered = applyQueryFilters(donations);
      filtered.sort(sortBySoonestExpiry);
      return res.json(filtered);
    }
    if (role === 'donor') {
      const donations = await Donation.find({ donor: req.user._id }).populate('assignedVolunteer', 'name email location');
      const filtered = applyQueryFilters(donations);
      filtered.sort(sortBySoonestExpiry);
      return res.json(filtered);
    }
    // volunteer
    // Include donations that are Available and either have expiryTime in the future or no expiryTime set
    const donations = await Donation.find({
      status: 'Available',
      $or: [
        { expiryTime: { $gt: new Date() } },
        { expiryTime: null }
      ]
    }).populate('donor', 'name email location');
    const filtered = applyQueryFilters(donations);
    filtered.sort(sortBySoonestExpiry);
    return res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.acceptRequest = async (req, res) => {
  try {
    const { urgencyStatus, acceptedQuantity, consumerName, consumerPhone } = req.body;
    if (consumerPhone) {
      const digits = consumerPhone.toString().replace(/\D/g, '');
      if (digits.length !== 10) return res.status(400).json({ message: 'Enter Valid Number' });
    }
    await expireStaleDonations();
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });
    if (donation.status !== 'Available') return res.status(400).json({ message: 'Donation not available' });
    const resolvedUnit = donation.unit || 'Pieces';
    if (!donation.unit) donation.unit = resolvedUnit;
    const availableQuantity = getAvailableQuantity(donation);
    // If acceptedQuantity provided and is less than available, create an Accepted record
    const takeQty = acceptedQuantity ? parseInt(acceptedQuantity, 10) : null;
    if (takeQty && (isNaN(takeQty) || takeQty <= 0)) return res.status(400).json({ message: 'Invalid acceptedQuantity' });

    if (takeQty && takeQty < availableQuantity) {
      // keep the original donation quantity intact and track only what remains
      donation.remainingQuantity = availableQuantity - takeQty;
      await donation.save();

      // create a new donation document representing the accepted portion
      const acceptedDonation = new Donation({
        donor: donation.donor,
        donorName: donation.donorName,
        donorPhone: donation.donorPhone,
        foodType: donation.foodType,
        quantity: takeQty,
        unit: resolvedUnit,
        location: donation.location,
        pickupTime: donation.pickupTime,
        expiryTime: donation.expiryTime,
        priority: donation.priority,
        status: 'Accepted',
        assignedVolunteer: req.user._id,
        assignedVolunteerName: consumerName || req.user.name || null,
        acceptedAt: new Date(),
        consumerName: consumerName || req.user.name || null,
        consumerPhone: consumerPhone || req.user.phone || null,
      });
      if (urgencyStatus === 'Yes') {
        acceptedDonation.priority = 'High Urgency';
        acceptedDonation.urgencyMarked = true;
      }
      await acceptedDonation.save();
      return res.json(acceptedDonation);
    }

    // default: accept entire donation
    donation.assignedVolunteer = req.user._id;
    donation.assignedVolunteerName = consumerName || req.user.name || donation.assignedVolunteerName || null;
    donation.status = 'Accepted';
    donation.acceptedAt = new Date();
    donation.remainingQuantity = 0;
    // set consumerName on the accepted (whole) donation
    donation.consumerName = consumerName || req.user.name || donation.consumerName || null;
    donation.consumerPhone = consumerPhone || req.user.phone || donation.consumerPhone || null;
    if (urgencyStatus === 'Yes') {
      donation.priority = 'High Urgency';
      donation.urgencyMarked = true;
    } else {
      donation.urgencyMarked = donation.urgencyMarked || false;
    }
    await donation.save();
    res.json(donation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await expireStaleDonations();
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });
    const previousStatus = normalizeStatus(donation.status);
    const normalizedStatus = normalizeStatus(status);
    donation.status = normalizedStatus || status;
    if (normalizedStatus === 'completed') {
      donation.completedAt = new Date();
    }
    if (normalizedStatus === 'completed' && donation.assignedVolunteer && previousStatus !== 'completed') {
      // increment volunteer's completedDeliveries
      await User.findByIdAndUpdate(donation.assignedVolunteer, { $inc: { completedDeliveries: 1 } });
    }
    await donation.save();
    res.json(donation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAcceptedRequests = async (req, res) => {
  try {
    await expireStaleDonations();
    const acceptedRequests = await Donation.find({
      assignedVolunteer: req.user._id,
      status: { $in: ['Accepted', 'accepted'] },
    })
      .populate('donor assignedVolunteer', 'name email phone location role');

    acceptedRequests.sort((a, b) => {
      const aTime = a.acceptedAt ? new Date(a.acceptedAt).getTime() : new Date(a.updatedAt).getTime();
      const bTime = b.acceptedAt ? new Date(b.acceptedAt).getTime() : new Date(b.updatedAt).getTime();
      return bTime - aTime;
    });

    res.json(acceptedRequests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Very simple volunteer suggestion: prefer same location and higher completedDeliveries
exports.getVolunteerSuggestions = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });
    const volunteers = await User.find({ role: 'volunteer' });
    const suggestions = volunteers.map(v => {
      const distanceScore = (v.location && donation.location && v.location.toLowerCase() === donation.location.toLowerCase()) ? 100 : 0;
      const completedScore = Math.min(v.completedDeliveries, 100); // cap
      const score = distanceScore + completedScore;
      return { volunteer: v, score };
    });
    suggestions.sort((a, b) => b.score - a.score);
    res.json(suggestions.slice(0, 5));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });
    await donation.remove();
    res.json({ message: 'Donation deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

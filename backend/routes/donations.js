const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const donationController = require('../controllers/donationController');

// Add donation (donor)
router.post('/', auth, role('donor'), donationController.addDonation);
// Get donations (role-based)
router.get('/', auth, donationController.getDonations);
// Volunteer accepts request
router.post('/:id/accept', auth, role('volunteer'), donationController.acceptRequest);
// Update status (volunteer/admin/donor)
router.patch('/:id/status', auth, donationController.updateStatus);
// Get volunteer suggestions
router.get('/:id/suggestions', auth, donationController.getVolunteerSuggestions);
// Admin delete donation
router.delete('/:id', auth, role('admin'), donationController.deleteDonation);

module.exports = router;

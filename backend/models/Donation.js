const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  donorName: { type: String },
  foodType: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, enum: ['Pieces', 'Packets', 'Litres'], required: true },
  location: { type: String, required: true },
  pickupTime: { type: Date },
  expiryTime: { type: Date },
  donorPhone: { type: String },
  remainingQuantity: { type: Number },
  urgencyMarked: { type: Boolean, default: false },
  consumerName: { type: String },
  consumerPhone: { type: String },
  acceptedAt: { type: Date },
  completedAt: { type: Date },
  priority: { type: String, enum: ['High Urgency', 'Normal'], default: 'Normal' },
  status: { type: String, enum: ['Available', 'Accepted', 'PickedUp', 'Completed', 'Cancelled', 'Expired', 'available', 'accepted', 'pickedup', 'completed', 'cancelled', 'expired'], default: 'Available' },
  assignedVolunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedVolunteerName: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Donation', DonationSchema);

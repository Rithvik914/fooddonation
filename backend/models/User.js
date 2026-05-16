const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'donor', 'volunteer'], default: 'donor' },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  roleSelected: { type: Boolean, default: true },
  location: { type: String },
  completedDeliveries: { type: Number, default: 0 },
  avatarUrl: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);

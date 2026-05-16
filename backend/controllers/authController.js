const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { normalizeEmail, isAdminEmail } = require('../utils/admin');

const adminPassword = '12345678';

function sanitizeUser(user) {
  const isGoogleUser = user.authProvider === 'google';
  const effectiveRole = isGoogleUser && user.role === 'admin' ? 'donor' : user.role;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: effectiveRole,
    location: user.location,
    completedDeliveries: user.completedDeliveries,
    avatarUrl: user.avatarUrl || null,
    authProvider: user.authProvider || 'local',
    roleSelected: isGoogleUser ? user.roleSelected === true : true,
  };
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, location } = req.body;
    const normalizedEmail = normalizeEmail(email);
    let user = await User.findOne({ email: normalizedEmail });
    if (user) return res.status(400).json({ message: 'User already exists' });
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);
    const userRole = isAdminEmail(normalizedEmail) ? 'admin' : role;
    user = new User({ name, email: normalizedEmail, password: hashed, role: userRole, location, avatarUrl: null, authProvider: 'local', roleSelected: true });
    await user.save();
    const payload = { id: user._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const adminLogin = isAdminEmail(normalizedEmail);
    let user = await User.findOne({ email: normalizedEmail });
    if (!user && adminLogin) {
      const salt = await bcrypt.genSalt(10);
      const hashedAdminPassword = await bcrypt.hash(adminPassword, salt);
      user = await User.create({
        name: normalizedEmail.split('@')[0],
        email: normalizedEmail,
        password: hashedAdminPassword,
        role: 'admin',
      });
    }
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    if (adminLogin && user.role !== 'admin') {
      user.role = 'admin';
      await user.save();
    }
    const isMatch = adminLogin
      ? password === adminPassword
      : user.password && await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
    const payload = { id: user._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    const userRole = adminLogin ? 'admin' : user.role;
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.me = async (req, res) => {
  try {
    // auth middleware attaches req.user without password
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });
    res.json(sanitizeUser(req.user));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.completeGoogleRole = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });
    if (req.user.authProvider !== 'google') {
      return res.status(400).json({ message: 'Google profile completion only applies to Google accounts' });
    }
    const { role } = req.body;
    if (!['donor', 'volunteer'].includes(role)) {
      return res.status(400).json({ message: 'Role must be donor or volunteer' });
    }
    req.user.role = role;
    req.user.roleSelected = true;
    await req.user.save();

    const payload = { id: req.user._id };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: sanitizeUser(req.user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

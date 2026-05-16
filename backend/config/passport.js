const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { isAdminEmail, normalizeEmail } = require('../utils/admin');

module.exports = function(passport) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_REDIRECT_URI
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = normalizeEmail(profile.emails && profile.emails[0] && profile.emails[0].value);
      const avatarUrl = (profile.photos && profile.photos[0] && profile.photos[0].value) || profile._json?.picture || null;
      if (!email) return done(new Error('No email from Google'));
      let user = await User.findOne({ email });
      if (!user) {
        const salt = await bcrypt.genSalt(10);
        const password = await bcrypt.hash(`google-${profile.id}`, salt);
        user = new User({
          name: profile.displayName || email.split('@')[0],
          email,
          password,
          role: 'donor',
          authProvider: 'google',
          roleSelected: false,
          avatarUrl: avatarUrl || null,
        });
        await user.save();
      }
      if (!user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(`google-${profile.id}`, salt);
        await user.save();
      }
      if (user.authProvider === 'google') {
        if (user.role === 'admin') {
          user.role = 'donor';
        }
        if (user.roleSelected !== true) {
          user.roleSelected = false;
        }
        await user.save();
      } else if (isAdminEmail(email) && user.role !== 'admin') {
        user.role = 'admin';
        await user.save();
      }
      if (avatarUrl && user.avatarUrl !== avatarUrl) {
        user.avatarUrl = avatarUrl;
        await user.save();
      }
      const payload = { id: user._id };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
      return done(null, { token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatarUrl: user.avatarUrl || avatarUrl || null, authProvider: user.authProvider || 'google', roleSelected: user.roleSelected === true } });
    } catch (err) {
      done(err);
    }
  }));

  passport.serializeUser((obj, done) => done(null, obj));
  passport.deserializeUser((obj, done) => done(null, obj));
};

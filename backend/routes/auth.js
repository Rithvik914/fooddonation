const express = require('express');
const router = express.Router();
const { register, login, getUsers, deleteUser, completeGoogleRole } = require('../controllers/authController');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const passport = require('passport');

// Google OAuth start
router.get('/google', passport.authenticate('google', { scope: ['profile','email'], session: false }));

// Google OAuth callback
router.get('/google/callback',
	passport.authenticate('google', { session: false, failureRedirect: '/login' }),
	(req, res) => {
		// req.user contains { token, user }
		const { token } = req.user || {};
		if (!token) return res.redirect('http://localhost:3000/login');
		// Redirect back to frontend with token
		res.redirect(`http://localhost:3000/auth/success?token=${token}`);
	}
);

// POST /api/auth/register
router.post('/register', register);
// POST /api/auth/login
router.post('/login', login);
router.put('/google/role', auth, completeGoogleRole);
// GET /api/auth/users (admin only)
router.get('/users', auth, role('admin'), getUsers);
router.delete('/users/:id', auth, role('admin'), deleteUser);

// GET /api/auth/me - returns current user based on token
const { me } = require('../controllers/authController');
router.get('/me', auth, me);

module.exports = router;

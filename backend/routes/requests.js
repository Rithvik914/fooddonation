const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const donationController = require('../controllers/donationController');

router.get('/accepted', auth, role('volunteer'), donationController.getAcceptedRequests);

module.exports = router;

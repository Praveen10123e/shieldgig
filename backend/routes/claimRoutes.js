const express = require('express');
const { getClaims, submitClaimSimulated, getAllClaimsAdmin, updateClaimStatus } = require('../controllers/claimController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, getClaims).post(protect, submitClaimSimulated);
router.route('/admin').get(protect, admin, getAllClaimsAdmin);
router.route('/admin/:id/status').put(protect, admin, updateClaimStatus);

module.exports = router;

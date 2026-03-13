const express = require('express');
const { getPolicies, purchasePolicy, getAllPoliciesAdmin } = require('../controllers/policyController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, getPolicies).post(protect, purchasePolicy);
router.route('/admin').get(protect, admin, getAllPoliciesAdmin);

module.exports = router;

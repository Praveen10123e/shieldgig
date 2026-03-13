const Policy = require('../models/Policy');
const User = require('../models/User');

// @desc    Get logged in user policies
// @route   GET /api/policies
// @access  Private
const getPolicies = async (req, res) => {
    try {
        const policies = await Policy.find({ user: req.user._id });
        res.json(policies);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Purchase a new insurance policy
// @route   POST /api/policies
// @access  Private
const purchasePolicy = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.recommendedPremium) {
            return res.status(400).json({ message: 'Risk assessment not complete. Please update profile.' });
        }

        // Check if user already has an active policy
        const activePolicy = await Policy.findOne({
            user: user._id,
            status: 'active',
            endDate: { $gt: new Date() } // Ensures it hasn't naturally expired based on dates
        });

        if (activePolicy) {
            return res.status(400).json({ message: 'You already have an active policy.' });
        }

        // In a real app, integrate a payment gateway here (e.g., Razorpay)
        // Simulate a successful payment and generate dummy transaction ID
        const mockTransactionId = `txn_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

        // Define coverage terms (Weekly Policy)
        const premiumAmount = user.recommendedPremium;

        // Coverage Logic (simplified, can be extended to use categories)
        let coverageLimit = 1000;
        if (user.riskCategory === 'Medium Risk') coverageLimit = 1500;
        if (user.riskCategory === 'High Risk') coverageLimit = 2000;

        const startDate = new Date();
        const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

        const policy = await Policy.create({
            user: user._id,
            premiumAmount,
            coverageLimit,
            startDate,
            endDate,
            status: 'active',
            transactionId: mockTransactionId,
            createdAt: new Date()
        });

        res.status(201).json(policy);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all policies (Admin)
// @route   GET /api/policies/admin
// @access  Private/Admin
const getAllPoliciesAdmin = async (req, res) => {
    try {
        const policies = await Policy.find({}).populate('user', 'displayName email deliveryPlatform');
        res.json(policies);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getPolicies, purchasePolicy, getAllPoliciesAdmin };

const Claim = require('../models/Claim');
const Policy = require('../models/Policy');
const User = require('../models/User');
const axios = require('axios');

// @desc    Get logged in user claims
// @route   GET /api/claims
// @access  Private
const getClaims = async (req, res) => {
    try {
        const claims = await Claim.find({ user: req.user._id }).populate('policy');
        res.json(claims);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Submit a simulated claim (for demo/manual testing)
// @route   POST /api/claims
// @access  Private
const submitClaimSimulated = async (req, res) => {
    try {
        const { disruptionEvent, disruptionDays } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const activePolicy = await Policy.findOne({
            user: user._id,
            status: 'active',
            endDate: { $gt: new Date() }
        });

        if (!activePolicy) {
            return res.status(400).json({ message: 'No active policy found' });
        }

        const incomeLoss = (user.averageDailyIncome || 500) * disruptionDays;
        const payoutAmount = Math.min(activePolicy.coverageLimit, incomeLoss);

        // Call AI Engine for Fraud Detection
        let fraudData = { is_fraud: false, fraud_probability: 0.05, flag_reason: null };
        try {
            // Count recent claims
            const recentClaimsCount = await Claim.countDocuments({
                user: user._id,
                createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
            });

            const aiResponse = await axios.post(`${process.env.AI_ENGINE_URL}/detect-fraud`, {
                worker_id: user._id.toString(),
                city: user.city,
                claim_amount: payoutAmount,
                recent_claims_count: recentClaimsCount
            });
            fraudData = aiResponse.data;
        } catch (error) {
            console.error('AI Engine Fraud Detection failed, proceeding normally', error.message);
        }

        const initialStatus = fraudData.is_fraud ? 'pending_review' : 'approved';
        const mockPaymentTxnId = initialStatus === 'approved' ? `payout_${Date.now()}_${Math.floor(Math.random() * 1000)}` : null;

        const claim = await Claim.create({
            user: user._id,
            policy: activePolicy._id,
            disruptionEvent,
            disruptionDays,
            incomeLoss,
            payoutAmount,
            status: initialStatus,
            isFraudFlagged: fraudData.is_fraud,
            fraudProbability: fraudData.fraud_probability,
            fraudReason: fraudData.flag_reason,
            paymentTransactionId: mockPaymentTxnId,
            createdAt: new Date()
        });

        res.status(201).json(claim);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all claims (Admin)
// @route   GET /api/claims/admin
// @access  Private/Admin
const getAllClaimsAdmin = async (req, res) => {
    try {
        const claims = await Claim.find({}).populate('user', 'displayName email').populate('policy');
        res.json(claims);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update claim status (Admin)
// @route   PUT /api/claims/admin/:id/status
// @access  Private/Admin
const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({ message: 'Claim not found' });
        }

        claim.status = status;
        if (status === 'approved' && !claim.paymentTransactionId) {
            claim.paymentTransactionId = `payout_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        }

        await claim.save();
        res.json(claim);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getClaims, submitClaimSimulated, getAllClaimsAdmin, updateClaimStatus };

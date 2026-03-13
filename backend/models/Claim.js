const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    policy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Policy',
        required: true
    },
    disruptionEvent: {
        type: String,
        required: true // e.g., 'Heavy Rain', 'Severe Pollution'
    },
    disruptionDays: {
        type: Number,
        required: true
    },
    incomeLoss: {
        type: Number,
        required: true
    },
    payoutAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['approved', 'rejected', 'pending_review'],
        default: 'approved'
    },
    isFraudFlagged: {
        type: Boolean,
        default: false
    },
    fraudProbability: {
        type: Number,
        default: 0
    },
    fraudReason: {
        type: String,
        default: null
    },
    paymentTransactionId: {
        type: String
    }
}, { timestamps: true });

const Claim = mongoose.model('Claim', claimSchema);
module.exports = Claim;

const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    premiumAmount: {
        type: Number,
        required: true
    },
    coverageLimit: {
        type: Number,
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'expired', 'cancelled'],
        default: 'active'
    },
    transactionId: {
        type: String,
        required: true
    }
}, { timestamps: true });

const Policy = mongoose.model('Policy', policySchema);
module.exports = Policy;

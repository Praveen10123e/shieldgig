const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    password: {
        type: String,
        select: false // Do not return password by default
    },
    displayName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    profilePicture: {
        type: String
    },
    role: {
        type: String,
        enum: ['worker', 'admin'],
        default: 'worker'
    },
    // Onboarding details
    deliveryPlatform: {
        type: String,
        enum: ['Swiggy', 'Zomato', 'Amazon', 'Zepto', 'Blinkit', 'Dunzo', 'Other', null],
        default: null
    },
    city: {
        type: String,
        default: null
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            default: [0, 0]
        }
    },
    averageDailyIncome: {
        type: Number,
        default: null
    },
    vehicleType: {
        type: String,
        enum: ['Bike', 'Scooter', 'Bicycle', 'EV', null],
        default: null
    },
    // Risk assessment details
    riskScore: {
        type: Number,
        default: null
    },
    riskCategory: {
        type: String,
        enum: ['Low Risk', 'Medium Risk', 'High Risk', null],
        default: null
    },
    recommendedPremium: {
        type: Number,
        default: null
    }
}, { timestamps: true });

const bcrypt = require('bcryptjs');

userSchema.pre('save', async function() {
    if (!this.isModified('password')) {
        return;
    }
    if (this.password) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
});

userSchema.methods.matchPassword = async function(enteredPassword) {
    if (!this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
};

// Create a 2dsphere index for location-based queries
userSchema.index({ location: '2dsphere' });

const User = mongoose.model('User', userSchema);
module.exports = User;

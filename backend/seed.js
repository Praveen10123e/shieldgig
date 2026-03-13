const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Policy = require('./models/Policy');
const Claim = require('./models/Claim');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shieldgig');
        console.log('MongoDB connected for seeding/clearing');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        await connectDB();

        // Clear existing data
        await User.deleteMany();
        await Policy.deleteMany();
        await Claim.deleteMany();

        console.log('Cleared existing data.');

        // 1. Create Mock Admin
        const adminUser = await User.create({
            googleId: 'admin_google_123',
            displayName: 'Admin User',
            email: 'admin@shieldgig.com',
            password: 'password123', // Added default password
            role: 'admin',
            isProfileComplete: true
        });

        // 2. Create Mock Workers
        const worker1 = await User.create({
            googleId: 'worker_google_123',
            displayName: 'Ravi Kumar',
            email: 'ravi@example.com',
            role: 'worker',
            deliveryPlatform: 'Zomato',
            city: 'Mumbai',
            averageDailyIncome: 600,
            vehicleType: 'Bike',
            riskScore: 78,
            riskCategory: 'High Risk',
            recommendedPremium: 60,
            location: {
                type: 'Point',
                coordinates: [72.8777, 19.0760]
            }
        });

        const worker2 = await User.create({
            googleId: 'worker_google_456',
            displayName: 'Suresh Menon',
            email: 'suresh@example.com',
            role: 'worker',
            deliveryPlatform: 'Swiggy',
            city: 'Bangalore',
            averageDailyIncome: 450,
            vehicleType: 'Scooter',
            riskScore: 45,
            riskCategory: 'Medium Risk',
            recommendedPremium: 40,
            location: {
                type: 'Point',
                coordinates: [77.5946, 12.9716]
            }
        });

        console.log('Created users.');

        // 3. Create Policies
        const policy1 = await Policy.create({
            user: worker1._id,
            premiumAmount: 60,
            coverageLimit: 2000,
            startDate: new Date(),
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days active
            status: 'active',
            transactionId: 'txn_mock_84392'
        });

        console.log('Created policies.');

        // 4. Create Claims
        await Claim.create({
            user: worker1._id,
            policy: policy1._id,
            disruptionEvent: 'Heavy Rain',
            disruptionDays: 2,
            incomeLoss: 1200,
            payoutAmount: 1200,
            status: 'approved',
            isFraudFlagged: false,
            paymentTransactionId: 'payout_mock_99112'
        });

        await Claim.create({
            user: worker2._id,
            policy: policy1._id, // Just mocking reference
            disruptionEvent: 'Severe Pollution',
            disruptionDays: 1,
            incomeLoss: 450,
            payoutAmount: 450,
            status: 'pending_review',
            isFraudFlagged: true,
            fraudProbability: 0.82,
            fraudReason: 'Claim frequency anomaly'
        });

        console.log('Created claims.');
        console.log('Data generation successful!');
        process.exit();
    } catch (error) {
        console.error('Error generating data:', error);
        process.exit(1);
    }
};

seedData();

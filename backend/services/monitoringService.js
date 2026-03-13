const cron = require('node-cron');
const axios = require('axios');
const User = require('../models/User');
const Policy = require('../models/Policy');
const Claim = require('../models/Claim');

// Helper to trigger claims for a specific city and disruption event
const triggerClaimsForCity = async (city, disruptionEvent, disruptionDays) => {
    try {
        console.log(`[Disruption Monitor] Triggering claims for ${city} due to ${disruptionEvent}`);

        // Find users in the affected city
        const users = await User.find({ city, role: 'worker' });

        for (let user of users) {
            // Find active policy
            const activePolicy = await Policy.findOne({
                user: user._id,
                status: 'active',
                endDate: { $gt: new Date() }
            });

            if (activePolicy) {
                // Check if a claim for this recent event already exists to prevent duplicate claims
                const existingClaim = await Claim.findOne({
                    user: user._id,
                    disruptionEvent,
                    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
                });

                if (!existingClaim) {
                    const incomeLoss = (user.averageDailyIncome || 500) * disruptionDays;
                    const payoutAmount = Math.min(activePolicy.coverageLimit, incomeLoss);

                    // Optional: Fraud check could be called here
                    const isFraudFlagged = false; // Trust automated background system mostly
                    const status = 'approved';
                    const mockPaymentTxnId = `auto_payout_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

                    await Claim.create({
                        user: user._id,
                        policy: activePolicy._id,
                        disruptionEvent,
                        disruptionDays,
                        incomeLoss,
                        payoutAmount,
                        status,
                        isFraudFlagged,
                        paymentTransactionId: mockPaymentTxnId
                    });

                    console.log(`[Disruption Monitor] Auto-claim processed for user ${user.email} in ${city} for ${payoutAmount}`);
                }
            }
        }
    } catch (error) {
        console.error(`[Disruption Monitor] Error triggering claims for ${city}:`, error.message);
    }
};

const startMonitoring = () => {
    // Run every 10 minutes
    cron.schedule('*/10 * * * *', async () => {
        console.log('[Disruption Monitor] Running environmental disruption checks...');

        // List of major gig worker cities to monitor
        const cities = ['Mumbai', 'Chennai', 'Delhi', 'Bangalore'];

        for (const city of cities) {
            try {
                // Simulate weather fetching since real API keys might be dummy strings
                let isHeavyRain = false;
                let isSeverePollution = false;

                // If keys are dummy, we sometimes simulate a random event for demonstration purposes
                if (process.env.OPENWEATHER_API_KEY && !process.env.OPENWEATHER_API_KEY.includes('dummy')) {
                    // Actual API Call
                    const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.OPENWEATHER_API_KEY}`);
                    if (weatherRes.data.rain && weatherRes.data.rain['1h'] > 15) isHeavyRain = true;
                } else {
                    // Simulation mode (e.g. 1% chance every 10 mins per city)
                    if (Math.random() < 0.01) isHeavyRain = true;
                }

                if (process.env.AQI_API_KEY && !process.env.AQI_API_KEY.includes('dummy')) {
                    // Actual AQI Call
                    const aqiRes = await axios.get(`https://api.waqi.info/feed/${city}/?token=${process.env.AQI_API_KEY}`);
                    if (aqiRes.data.data.aqi > 300) isSeverePollution = true;
                } else {
                    // Simulation mode
                    if (city === 'Delhi' && Math.random() < 0.05) isSeverePollution = true;
                }

                // Process Triggers
                if (isHeavyRain) {
                    await triggerClaimsForCity(city, 'Heavy Rain', 1);
                }

                if (isSeverePollution) {
                    await triggerClaimsForCity(city, 'Severe Pollution', 1);
                }

            } catch (error) {
                console.error(`[Disruption Monitor] Checking failed for ${city}:`, error.message);
            }
        }
    });

    console.log('[Disruption Monitor] Background jobs initialized.');
};

module.exports = { startMonitoring };

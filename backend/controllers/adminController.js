const User = require('../models/User');
const Policy = require('../models/Policy');
const Claim = require('../models/Claim');

// @desc    Get dashboard metrics for admin
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
    try {
        const totalWorkers = await User.countDocuments({ role: 'worker' });
        const activePolicies = await Policy.countDocuments({ status: 'active', endDate: { $gt: new Date() } });
        const totalClaims = await Claim.countDocuments({});
        const approvedClaims = await Claim.countDocuments({ status: 'approved' });
        const pendingClaims = await Claim.countDocuments({ status: 'pending_review' });
        const fraudAlerts = await Claim.countDocuments({ isFraudFlagged: true });

        // Sum total payouts
        const fullClaims = await Claim.find({ status: 'approved' });
        const totalPayouts = fullClaims.reduce((acc, curr) => acc + curr.payoutAmount, 0);

        // Generate Platform Growth Data (Last 4 Months)
        const fourMonthsAgo = new Date();
        fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 3);
        fourMonthsAgo.setDate(1); // Start of that month

        const [recentPolicies, recentClaims] = await Promise.all([
            Policy.find({ createdAt: { $gte: fourMonthsAgo } }),
            Claim.find({ createdAt: { $gte: fourMonthsAgo } })
        ]);

        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const growthMap = {};

        // Initialize last 4 months
        for (let i = 3; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const monthName = monthNames[d.getMonth()];
            growthMap[monthName] = { name: monthName, policies: 0, claims: 0, sortKey: d.getFullYear() * 100 + d.getMonth() };
        }

        recentPolicies.forEach(p => {
            if (!p.createdAt) return;
            const monthName = monthNames[new Date(p.createdAt).getMonth()];
            if (growthMap[monthName]) growthMap[monthName].policies += 1;
        });

        recentClaims.forEach(c => {
            if (!c.createdAt) return;
            const monthName = monthNames[new Date(c.createdAt).getMonth()];
            if (growthMap[monthName]) growthMap[monthName].claims += 1;
        });

        const platformGrowth = Object.values(growthMap).sort((a,b) => a.sortKey - b.sortKey).map(({ sortKey, ...rest }) => rest);

        res.json({
            totalWorkers,
            activePolicies,
            totalClaims,
            approvedClaims,
            pendingClaims,
            fraudAlerts,
            totalPayouts,
            platformGrowth
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getDashboardStats };

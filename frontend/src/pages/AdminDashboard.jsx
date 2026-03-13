import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../App';
import { Navigate } from 'react-router-dom';
import api from '../utils/api';
import { Users, Shield, FileText, AlertTriangle, TrendingUp, IndianRupee, Activity, Search } from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-3 shadow-xl">
        <p className="font-semibold text-foreground text-sm mb-1">{label}</p>
        {payload.map((entry, index) => (
            <p key={index} className="text-xs font-medium flex items-center justify-between gap-4" style={{ color: entry.fill || 'var(--color-primary)' }}>
                <span>{entry.name}:</span>
                <span className="font-bold">{entry.value}</span>
            </p>
        ))}
      </div>
    );
  }
  return null;
};

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);
    const [stats, setStats] = useState(null);
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAdminData = async () => {
        try {
            const [statsRes, claimsRes] = await Promise.all([
                api.get('/admin/stats'),
                api.get('/claims/admin')
            ]);
            setStats(statsRes.data);
            setClaims(claimsRes.data);
        } catch (error) {
            console.error("Failed to fetch admin data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.role === 'admin') {
            fetchAdminData();
        }
    }, [user]);

    const handleApprove = async (claimId) => {
        try {
            await api.put(`/claims/admin/${claimId}/status`, { status: 'approved' });
            // Refresh data
            fetchAdminData();
        } catch (error) {
            console.error("Failed to approve claim", error);
            alert("Failed to approve claim");
        }
    };

    const handleReject = async (claimId) => {
        if (!window.confirm("Are you sure you want to reject this claim?")) return;
        try {
            await api.put(`/claims/admin/${claimId}/status`, { status: 'rejected' });
            // Refresh data
            fetchAdminData();
        } catch (error) {
            console.error("Failed to reject claim", error);
            alert("Failed to reject claim");
        }
    };

    if (user?.role !== 'admin') {
        return <Navigate to="/dashboard" />;
    }

    if (loading || !stats) {
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] w-full">
                <Shield className="h-12 w-12 text-primary animate-pulse mb-4" />
                <div className="text-muted-foreground font-medium text-sm tracking-widest uppercase">Initializing Command Center...</div>
            </div>
        );
    }

    const { platformGrowth } = stats;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10 fade-in">
            {/* Topbar */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
                <div>
                    <h1 className="text-3xl font-bold text-foreground tracking-tight">Admin Control Center</h1>
                    <p className="text-muted-foreground font-medium mt-1">System-wide overview and operational analytics.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="font-mono text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-md border border-border">
                        ADMIN_ENV
                    </div>
                </div>
            </div>

            {/* Metrics Row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Workers" 
                    value={stats.totalWorkers} 
                    icon={<Users className="h-5 w-5" />} 
                    colorClass="text-blue-500" 
                    bgClass="bg-blue-500/10" 
                />
                <StatCard 
                    title="Active Policies" 
                    value={stats.activePolicies} 
                    icon={<Shield className="h-5 w-5" />} 
                    colorClass="text-brand-500" 
                    bgClass="bg-brand-500/10" 
                />
                <StatCard 
                    title="Total Claims" 
                    value={stats.totalClaims} 
                    icon={<FileText className="h-5 w-5" />} 
                    colorClass="text-purple-500" 
                    bgClass="bg-purple-500/10" 
                />
                <StatCard 
                    title="Total Payouts" 
                    value={`₹${stats.totalPayouts.toLocaleString()}`} 
                    icon={<IndianRupee className="h-5 w-5" />} 
                    colorClass="text-emerald-500" 
                    bgClass="bg-emerald-500/10" 
                />
            </div>

            {/* Metrics Row 2 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    title="Approved Claims" 
                    value={stats.approvedClaims} 
                    icon={<TrendingUp className="h-5 w-5" />} 
                    colorClass="text-emerald-500" 
                    bgClass="bg-emerald-500/10" 
                    flexRow={true}
                />
                <StatCard 
                    title="Pending Review" 
                    value={stats.pendingClaims} 
                    icon={<Activity className="h-5 w-5" />} 
                    colorClass="text-orange-500" 
                    bgClass="bg-orange-500/10" 
                    flexRow={true}
                />
                <StatCard 
                    title="Fraud Alerts" 
                    value={stats.fraudAlerts} 
                    icon={<AlertTriangle className="h-5 w-5" />} 
                    colorClass="text-red-500" 
                    bgClass="bg-red-500/10" 
                    flexRow={true}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                {/* Platform Growth Chart */}
                <div className="glass-card p-6 lg:col-span-2 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-foreground tracking-tight">Platform Growth</h2>
                            <p className="text-sm text-muted-foreground font-medium mt-1">
                                Policy issuance versus claims filed over the last quarter.
                            </p>
                        </div>
                    </div>
                    <div className="flex-1 w-full min-h-[300px] mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={platformGrowth} barSize={24} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--color-muted-foreground)', fontSize: 12, fontWeight: 500}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--color-muted-foreground)', fontSize: 12, fontWeight: 500}} />
                                <Tooltip cursor={{fill: 'var(--color-muted)'}} content={<CustomTooltip />} />
                                <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 500, color: 'var(--color-foreground)' }} />
                                <Bar dataKey="policies" name="New Policies" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="claims" name="Claims Filed" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Fraud Alerts Side Panel */}
                <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
                    <div className="flex w-full justify-between items-start mb-6 -mt-2">
                        <h2 className="text-lg font-bold text-foreground tracking-tight">System Security</h2>
                    </div>
                    {stats.fraudAlerts === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 flex-1 w-full">
                            <Shield className="h-16 w-16 text-emerald-500/20 mb-4" />
                            <p className="text-foreground font-semibold">System Secure</p>
                            <p className="text-muted-foreground text-sm mt-1">No anomalous claim patterns detected by AI engine.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 flex-1 w-full border border-red-500/20 bg-red-500/5 rounded-2xl relative overflow-hidden">
                            <div className="absolute inset-x-0 top-0 h-1 bg-red-500"></div>
                            <AlertTriangle className="h-14 w-14 text-red-500 mb-4 animate-pulse" />
                            <h3 className="text-red-500 font-bold text-xl mb-1">Attention Required</h3>
                            <p className="text-foreground font-semibold text-2xl">{stats.fraudAlerts} Items</p>
                            <p className="text-muted-foreground text-sm mt-2 px-4">Flagged by AI fraud detection for manual review.</p>
                            <button className="mt-6 px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-lg shadow-md transition-colors">
                                Review Queue
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Claims Approval Queue */}
            <div className="glass-card p-6 mt-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-foreground tracking-tight">Requires Admin Approval</h2>
                        <p className="text-sm text-muted-foreground font-medium mt-1">
                            Claims flagged by the AI engine or requiring manual override.
                        </p>
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-muted-foreground">
                        <thead className="text-xs text-foreground uppercase bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Worker</th>
                                <th className="px-6 py-4 font-semibold">Event</th>
                                <th className="px-6 py-4 font-semibold">Income Loss</th>
                                <th className="px-6 py-4 font-semibold">Risk Engine Flag</th>
                                <th className="px-6 py-4 font-semibold text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {claims.filter(c => c.status === 'pending_review').length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-muted-foreground font-medium">
                                        All caught up. No claims pending review.
                                    </td>
                                </tr>
                            ) : (
                                claims.filter(c => c.status === 'pending_review').map(claim => (
                                    <tr key={claim._id} className="border-b border-border hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-medium text-foreground">
                                            {claim.user?.displayName || 'Unknown Worker'}
                                            <div className="text-xs text-muted-foreground">{claim.user?.email}</div>
                                        </td>
                                        <td className="px-6 py-4 text-foreground">
                                            {claim.disruptionEvent}
                                            <div className="text-xs text-muted-foreground">{claim.disruptionDays} Days Disrupted</div>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-foreground">
                                            ₹{claim.incomeLoss}
                                        </td>
                                        <td className="px-6 py-4">
                                            {claim.isFraudFlagged ? (
                                                <div className="flex items-center gap-1.5 text-red-500 bg-red-500/10 px-2.5 py-1 rounded-md w-fit">
                                                    <AlertTriangle className="w-3.5 h-3.5" />
                                                    <span className="text-xs font-bold">{Math.round(claim.fraudProbability * 100)}% Probability</span>
                                                </div>
                                            ) : (
                                                <span className="text-emerald-500 font-medium">Clear</span>
                                            )}
                                            {claim.fraudReason && <div className="text-[10px] mt-1 text-red-400 capitalize">{claim.fraudReason}</div>}
                                        </td>
                                        <td className="px-6 py-4 text-right flex items-center justify-end gap-3">
                                            <button 
                                                onClick={() => handleReject(claim._id)}
                                                className="px-4 py-2 bg-transparent hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-500 font-semibold text-xs rounded-lg transition-colors border border-rose-200 dark:border-rose-500/30"
                                            >
                                                Reject
                                            </button>
                                            <button 
                                                onClick={() => handleApprove(claim._id)}
                                                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
                                            >
                                                Approve Payout
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, colorClass, bgClass, flexRow = false }) => (
    <div className={`glass-card p-6 flex ${flexRow ? 'flex-row items-center justify-between' : 'flex-col justify-between'}`}>
        <div className={`flex justify-between items-start ${!flexRow && 'mb-4'}`}>
            <div className={`${bgClass} p-2.5 rounded-xl ${colorClass} ${flexRow && 'order-last'}`}>
                {icon}
            </div>
        </div>
        <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-foreground tracking-tight">{value}</h3>
        </div>
    </div>
);

export default AdminDashboard;

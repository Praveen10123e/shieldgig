import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../App';
import { Link, Navigate } from 'react-router-dom';
import api from '../utils/api';
import axios from 'axios';

import { Search, Shield, Fingerprint, CloudRain, AlertCircle, TrendingUp, IndianRupee, Activity, Map, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, YAxis, CartesianGrid } from 'recharts';

// ... (dummy data omitted for brevity, keeping original lines intact)

const dummyActivityData = [
  { name: 'Mon', risk: 30, savings: 100 },
  { name: 'Tue', risk: 35, savings: 120 },
  { name: 'Wed', risk: 45, savings: 105 },
  { name: 'Thu', risk: 20, savings: 130 },
  { name: 'Fri', risk: 60, savings: 125 },
  { name: 'Sat', risk: 80, savings: 145 },
  { name: 'Sun', risk: 40, savings: 165 },
];

const dummyClaimsHistory = [
  { month: 'Jan', claims: 2 },
  { month: 'Feb', claims: 0 },
  { month: 'Mar', claims: 1 },
  { month: 'Apr', claims: 3 },
  { month: 'May', claims: 0 },
  { month: 'Jun', claims: 2 },
];

const dummyHeatmapData = [
  { area: 'Gandhipuram', risk: 65, trend: 'up' },
  { area: 'RS Puram', risk: 30, trend: 'down' },
  { area: 'Peelamedu', risk: 45, trend: 'up' },
  { area: 'Saravanampatti', risk: 85, trend: 'up' },
  { area: 'Singanallur', risk: 20, trend: 'down' },
  { area: 'Erode City', risk: 75, trend: 'up' },
  { area: 'Perundurai', risk: 50, trend: 'up' },
  { area: 'Gobichettipalayam', risk: 15, trend: 'down' },
  { area: 'Bhavani', risk: 40, trend: 'down' },
  { area: 'Sathyamangalam', risk: 90, trend: 'up' },
];

const CustomTooltip = ({ active, payload, label, theme }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`rounded-xl border border-border bg-card p-3 shadow-xl`}>
        <p className="font-semibold text-foreground text-sm mb-1">{label}</p>
        {payload.map((entry, index) => (
            <p key={index} className="text-xs font-medium flex items-center justify-between gap-4" style={{ color: entry.color }}>
                <span>{entry.name}:</span>
                <span className="font-bold">{entry.value}</span>
            </p>
        ))}
      </div>
    );
  }
  return null;
};

const RiskGauge = ({ score }) => {
    const radius = 50;
    const stroke = 10;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - ((score || 0) / 100) * circumference;
  
    // Determine color based on score
    let strokeColor = 'var(--color-primary)';
    if (score > 60) strokeColor = 'var(--color-destructive)';
    else if (score > 30) strokeColor = '#f59e0b'; // amber
  
    return (
      <div className="relative flex items-center justify-center layout-group">
        <svg height={radius * 2} width={radius * 2} className="-rotate-90 transform">
          <circle
            stroke="var(--color-muted)"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={strokeColor}
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 1.5s ease-out' }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-foreground tracking-tighter">{score || 0}</span>
        </div>
      </div>
    );
};

const WorkerDashboard = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);

    const [policies, setPolicies] = useState([]);
    const [claims, setClaims] = useState([]);
    const [riskData, setRiskData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submittingClaim, setSubmittingClaim] = useState(false);

    if (user?.role === 'admin') {
        return <Navigate to="/admin" />;
    }

    const fetchData = async () => {
        try {
            const [policiesRes, claimsRes, riskRes] = await Promise.all([
                api.get('/policies').catch(() => ({ data: [] })),
                api.get('/claims').catch(() => ({ data: [] })),
                axios.get('http://localhost:5000/api/risk').catch(() => ({ data: { risk: { risk_score: 42, risk_category: 'Medium Risk' } } }))
            ]);
            setPolicies(policiesRes.data);
            setClaims(claimsRes.data);
            setRiskData(riskRes.data);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleFileClaim = async () => {
        if (!policies.find(p => p.status === 'active')) {
            alert("You need an active policy to file a claim.");
            return;
        }
        setSubmittingClaim(true);
        try {
            await api.post('/claims', {
                disruptionEvent: 'Simulated Extreme Weather',
                disruptionDays: 2
            });
            await fetchData(); // Refresh table
            alert("Claim filed successfully. It is now routing through the AI engine.");
        } catch (error) {
            console.error("Error filing claim", error);
            alert(error.response?.data?.message || "Failed to file claim.");
        } finally {
            setSubmittingClaim(false);
        }
    };

    const activePolicy = policies.find(p => p.status === 'active' && new Date(p.endDate) > new Date());
    const totalPayout = claims.filter(c => c.status === 'approved').reduce((acc, curr) => acc + curr.payoutAmount, 0);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] w-full">
                <Shield className="h-12 w-12 text-primary animate-pulse mb-4" />
                <div className="text-muted-foreground font-medium text-sm tracking-widest uppercase">Initializing Interface...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10 fade-in">
            {/* Topbar equivalent inside main area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
                <div>
                    <h1 className="text-3xl font-bold text-foreground tracking-tight">Overview</h1>
                    <p className="text-muted-foreground font-medium mt-1">Real-time risk and coverage analytics for {user?.deliveryPlatform || 'your operations'}.</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="font-mono text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-md border border-border">
                        LIVE_ENV
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input 
                            type="text" 
                            placeholder="Search data..." 
                            className="pl-9 pr-4 py-2 bg-card border border-border rounded-lg shadow-sm focus:ring-1 focus:ring-primary focus:border-primary w-64 text-sm font-medium text-foreground outline-none transition-all placeholder:text-muted-foreground"
                        />
                    </div>
                </div>
            </div>

            {/* Premium Gradient High Risk Alert Banner */}
            {riskData?.risk?.risk_category === 'High Risk' && (
                <div className="bg-gradient-to-r from-red-500 to-rose-600 rounded-xl p-0.5 shadow-lg shadow-red-500/20">
                    <div className="bg-background rounded-[10px] p-4 px-6 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="bg-red-500/10 p-2 rounded-full text-red-500">
                                <AlertCircle className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-foreground font-semibold text-sm">Critical Environmental Alert</h3>
                                <p className="text-muted-foreground mt-0.5 text-sm">
                                    Severe conditions predicted in your zone. Parametric policies are armed.
                                </p>
                            </div>
                        </div>
                        <button className="px-4 py-2 bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 font-semibold text-xs uppercase tracking-wider rounded-lg transition-colors hover:bg-red-100 dark:hover:bg-red-500/20">
                            Acknowledge
                        </button>
                    </div>
                </div>
            )}

            {/* 4 Stat Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* AI Risk Score Gauge Card */}
                <div className="glass-card p-6 flex items-center justify-between group">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground mb-4">Live Risk Score</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-xl font-bold text-foreground">
                                {riskData?.risk?.risk_category || 'Pending'}
                            </h3>
                        </div>
                    </div>
                    <div className="transform group-hover:scale-110 transition-transform duration-500">
                        <RiskGauge score={riskData?.risk?.risk_score} />
                    </div>
                </div>

                {/* Shield Coverage */}
                <div className="glass-card p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <div className="bg-primary/10 p-2.5 rounded-xl text-primary mb-2">
                            <Shield className="h-5 w-5" />
                        </div>
                        <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider ${activePolicy ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                            {activePolicy ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Max Coverage Limits</p>
                        <h3 className="text-3xl font-bold text-foreground tracking-tight">
                            {activePolicy ? `₹${activePolicy.coverageLimit}` : '₹0'}
                        </h3>
                    </div>
                </div>

                {/* Total Payouts */}
                <div className="glass-card p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-500 mb-2">
                            <IndianRupee className="h-5 w-5" />
                        </div>
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Total Payouts Yield</p>
                        <h3 className="text-3xl font-bold text-foreground tracking-tight">
                            ₹{totalPayout.toLocaleString()}
                        </h3>
                    </div>
                </div>

                {/* Claims Made */}
                <div className="glass-card p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <div className="bg-orange-500/10 p-2.5 rounded-xl text-orange-500 mb-2">
                            <Activity className="h-5 w-5" />
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Process Claims</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-3xl font-bold text-foreground tracking-tight">
                                {claims.length}
                            </h3>
                            <span className="text-sm font-medium text-muted-foreground">incidents</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                
                {/* Risk Trend Line Chart */}
                <div className="glass-card p-6 lg:col-span-2 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-foreground tracking-tight">7-Day Risk vs Payouts Trend</h2>
                            <p className="text-sm text-muted-foreground font-medium mt-1">
                                Correlation between environmental risk factors and automated disbursements.
                            </p>
                        </div>
                        <div className="bg-primary/10 px-3 py-1.5 rounded-md text-primary font-bold text-xs">
                            Live Data
                        </div>
                    </div>

                    <div className="flex-1 w-full min-h-[250px] mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dummyActivityData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--color-muted-foreground)', fontSize: 12, fontWeight: 500}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--color-muted-foreground)', fontSize: 12, fontWeight: 500}} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                <Tooltip content={<CustomTooltip theme={theme} />} />
                                <Area type="monotone" dataKey="risk" name="AI Risk Score" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" />
                                <Area type="monotone" dataKey="savings" name="Yield Potential" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSavings)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* City Risk Heatmap Mock */}
                <div className="glass-card p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-foreground tracking-tight flex items-center gap-2">
                            <Map className="w-5 h-5 text-primary" /> Region Heatmap
                        </h2>
                        <button className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">View Map</button>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                        {dummyHeatmapData.map((d, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50 hover:bg-muted transition-colors border-transparent hover:border-border cursor-pointer group">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2.5 h-2.5 rounded-full ${d.risk > 70 ? 'bg-red-500' : d.risk > 40 ? 'bg-amber-500' : 'bg-emerald-500'} shadow-[0_0_8px_currentColor]`}></div>
                                    <span className="font-medium text-sm text-foreground">{d.area}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-mono text-sm text-muted-foreground">{d.risk} CPI</span>
                                    {d.trend === 'up' ? <ArrowUpRight className="w-4 h-4 text-red-500" /> : <ArrowDownRight className="w-4 h-4 text-emerald-500" />}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                
                {/* Claims History Bar Chart */}
                <div className="glass-card p-6 lg:col-span-2">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="font-bold text-foreground text-lg tracking-tight">Claims History</h3>
                            <p className="text-xs font-medium text-muted-foreground mt-1">Number of automated payouts triggered over the last 6 months.</p>
                        </div>
                    </div>

                    <div className="h-48 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dummyClaimsHistory} barSize={32}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'var(--color-muted-foreground)', fontSize: 12, fontWeight: 500}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--color-muted-foreground)', fontSize: 12, fontWeight: 500}} />
                                <Tooltip cursor={{fill: 'var(--color-muted)'}} content={<CustomTooltip theme={theme} />} />
                                <Bar dataKey="claims" name="Total Claims" radius={[4, 4, 0, 0]}>
                                    {dummyClaimsHistory.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={'var(--color-primary)'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Quick Actions / Integration Status */}
                <div className="glass-card p-6 flex flex-col items-center text-center justify-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    
                    <div className="w-16 h-16 rounded-2xl bg-muted border border-border flex items-center justify-center mb-6 shadow-sm">
                        <Zap className="h-8 w-8 text-primary" />
                    </div>
                    
                    <h2 className="text-lg font-bold text-foreground mb-2 leading-tight">Instant Payouts Enabled</h2>
                    <p className="text-muted-foreground text-sm mb-6">
                        Your account is linked to the active parametric engine. If conditions cross your policy threshold, payouts are routed automatically.
                    </p>
                    
                    <button 
                        onClick={handleFileClaim}
                        disabled={submittingClaim || !activePolicy}
                        className="w-full mt-auto bg-foreground hover:bg-foreground/90 disabled:bg-muted disabled:text-muted-foreground text-background font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-md shadow-foreground/10"
                    >
                        {submittingClaim ? 'Processing...' : 'Simulate Disruption Claim'}
                    </button>
                    {!activePolicy && (
                        <p className="text-[10px] text-red-500 font-medium mt-2">Active policy required to test claims.</p>
                    )}
                </div>

            </div>

        </div>
    );
};

export default WorkerDashboard;
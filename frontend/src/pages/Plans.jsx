import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import api from '../utils/api';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Shield, Check, AlertTriangle } from 'lucide-react';

const Plans = () => {
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [activePolicy, setActivePolicy] = useState(null);
    const navigate = useNavigate();

    if (user?.role === 'admin') {
        return <Navigate to="/admin" />;
    }

    useEffect(() => {
        const fetchPolicies = async () => {
            try {
                const res = await api.get('/policies');
                const active = res.data.find(p => p.status === 'active' && new Date(p.endDate) > new Date());
                setActivePolicy(active);
            } catch (error) {
                console.error("Failed to fetch policies", error);
            }
        };
        fetchPolicies();
    }, []);

    const handlePurchase = async () => {
        setLoading(true);
        try {
            await api.post('/policies');
            alert("Payment successful. Policy purchased!");
            navigate('/dashboard');
        } catch (error) {
            alert(error.response?.data?.message || "Failed to purchase policy");
        } finally {
            setLoading(false);
        }
    };

    if (!user?.recommendedPremium) {
        return (
            <div className="p-8 text-center text-slate-500">
                Incomplete Risk Assessment. Please update your profile first.
            </div>
        );
    }

    // Calculate limits based on risk category
    let coverageLimit = 1000;
    if (user.riskCategory === 'Medium Risk') coverageLimit = 1500;
    if (user.riskCategory === 'High Risk') coverageLimit = 2000;

    return (
        <div className="max-w-3xl mx-auto py-8">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Income Protection Plans</h1>
                <p className="text-slate-500 mt-2 text-lg">Personalized based on your unique AI Risk Profile in {user.city}</p>
            </div>

            {activePolicy ? (
                <Card className="border-brand-200 bg-brand-50 mb-8">
                    <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="bg-white p-3 rounded-full text-brand-600 shadow-sm">
                                <Shield className="h-8 w-8" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg">Active Protection</h3>
                                <p className="text-slate-600">Your income is currently protected until {new Date(activePolicy.endDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <Button variant="outline" onClick={() => navigate('/dashboard')}>View Details</Button>
                    </CardContent>
                </Card>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Recommended Plan */}
                <div className="relative">
                    <div className="absolute -top-4 left-0 right-0 flex justify-center z-10">
                        <span className="bg-brand-600 text-white text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full shadow-sm">
                            AI Recommended
                        </span>
                    </div>
                    <Card className="border-brand-500 shadow-md h-full flex flex-col pt-4">
                        <CardHeader className="text-center pb-4 border-none">
                            <CardTitle className="text-2xl font-bold text-slate-900">Weekly Shield</CardTitle>
                            <div className="mt-4 flex items-baseline justify-center gap-1">
                                <span className="text-4xl font-extrabold text-slate-900">₹{user.recommendedPremium}</span>
                                <span className="text-slate-500 font-medium">/week</span>
                            </div>
                            <p className="text-sm text-slate-500 mt-2">Tailored for your {user.riskCategory} profile</p>
                        </CardHeader>
                        <CardContent className="flex-grow space-y-4 pt-0">
                            <div className="pt-4 border-t border-slate-100">
                                <ul className="space-y-3">
                                    <li className="flex gap-2">
                                        <Check className="h-5 w-5 text-brand-500 flex-shrink-0" />
                                        <span className="text-slate-700"><strong>₹{coverageLimit}</strong> Maximum coverage per week</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <Check className="h-5 w-5 text-brand-500 flex-shrink-0" />
                                        <span className="text-slate-700">Automatic payouts for heavy rain & floods</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <Check className="h-5 w-5 text-brand-500 flex-shrink-0" />
                                        <span className="text-slate-700">Automatic payouts for severe pollution (AQI {'>'} 300)</span>
                                    </li>
                                    <li className="flex gap-2">
                                        <Check className="h-5 w-5 text-brand-500 flex-shrink-0" />
                                        <span className="text-slate-700">Zero manual claim filing needed</span>
                                    </li>
                                </ul>
                            </div>
                        </CardContent>
                        <CardFooter className="bg-white border-t-0 pb-6 pt-0">
                            <Button
                                onClick={handlePurchase}
                                disabled={loading || activePolicy}
                                className="w-full text-lg shadow-md hover:shadow-lg transition-all"
                                size="lg"
                            >
                                {loading ? 'Processing...' : activePolicy ? 'Already Covered' : 'Pay via simulated UPI'}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>

                {/* Info Card */}
                <Card className="bg-slate-50 border-none flex flex-col justify-center shadow-none text-center p-8">
                    <AlertTriangle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-700 mb-2">Why this Premium?</h3>
                    <p className="text-slate-500 mb-4 text-sm leading-relaxed">
                        Our AI engine calculated your premium based on your location ({user.city}), historical weather disruptions, and current environmental risks.
                    </p>
                    <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-1 rounded">Your Risk Category</span>
                        <div className={`mt-2 font-bold ${user.riskCategory === 'High Risk' ? 'text-red-600' :
                                user.riskCategory === 'Medium Risk' ? 'text-orange-500' : 'text-green-600'
                            }`}>
                            {user.riskCategory}
                        </div>
                    </div>
                </Card>

            </div>
        </div>
    );
};

export default Plans;

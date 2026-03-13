import React, { useContext } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Shield, CloudRain, Wind, Activity } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { AuthContext } from '../context/AuthContext';

const Landing = () => {
    const { user } = useContext(AuthContext);

    if (user) {
        if (user.isProfileComplete) {
            return <Navigate to="/dashboard" replace />;
        } else {
            return <Navigate to="/onboarding" replace />;
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
            <div className="mb-8 p-4 bg-brand-100 rounded-full inline-block">
                <Shield className="h-16 w-16 text-brand-600" />
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
                Income Protection for <span className="text-brand-600">Gig Workers</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-600 max-w-3xl mb-12">
                AI-powered parametric insurance that automatically compensates you when extreme weather or severe pollution prevents you from working.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-16">
                <Link to="/login">
                    <Button size="lg" className="w-full sm:w-auto text-lg px-8">Get Protected Now</Button>
                </Link>
                <Link to="/login">
                    <Button size="lg" variant="secondary" className="w-full sm:w-auto text-lg px-8">How it Works</Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                    <div className="h-12 w-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                        <CloudRain className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Heavy Rain & Floods</h3>
                    <p className="text-slate-600">Automatic payouts if your city experiences severe rainfall or flooding.</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                    <div className="h-12 w-12 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center mb-4">
                        <Wind className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Severe Pollution</h3>
                    <p className="text-slate-600">Compensation triggered when AQI levels become hazardous for delivery.</p>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
                    <div className="h-12 w-12 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mb-4">
                        <Activity className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Zero Claim Filing</h3>
                    <p className="text-slate-600">Our AI engine monitors conditions and approves payouts automatically.</p>
                </div>
            </div>
        </div>
    );
};

export default Landing;

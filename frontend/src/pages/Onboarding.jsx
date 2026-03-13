import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

const Onboarding = () => {
    const { user, setUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        deliveryPlatform: '',
        city: 'Mumbai',
        vehicleType: 'Bike',
        averageDailyIncome: 500
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Simulate geolocation for demo purposes based on selected city
            const mockLocation = {
                'Mumbai': { lat: 19.0760, lng: 72.8777 },
                'Chennai': { lat: 13.0827, lng: 80.2707 },
                'Delhi': { lat: 28.7041, lng: 77.1025 },
                'Bangalore': { lat: 12.9716, lng: 77.5946 },
            }[formData.city] || { lat: 0, lng: 0 };

            const res = await api.post('/auth/update-profile', {
                ...formData,
                averageDailyIncome: Number(formData.averageDailyIncome),
                latitude: mockLocation.lat,
                longitude: mockLocation.lng
            });

            setUser(res.data);
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Failed to update profile. Please ensure backend and AI engine are running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto py-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
                    <p className="text-slate-500 mt-2">We need a few details to calculate your risk profile and recommend insurance plans.</p>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6">

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Delivery Platform</label>
                            <select
                                name="deliveryPlatform"
                                required
                                value={formData.deliveryPlatform}
                                onChange={handleChange}
                                className="w-full h-10 px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            >
                                <option value="" disabled>Select Platform</option>
                                <option value="Zomato">Zomato</option>
                                <option value="Swiggy">Swiggy</option>
                                <option value="Amazon">Amazon</option>
                                <option value="Zepto">Zepto</option>
                                <option value="Blinkit">Blinkit</option>
                                <option value="Dunzo">Dunzo</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Operational City</label>
                            <select
                                name="city"
                                required
                                value={formData.city}
                                onChange={handleChange}
                                className="w-full h-10 px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            >
                                <option value="Mumbai">Mumbai</option>
                                <option value="Chennai">Chennai</option>
                                <option value="Delhi">Delhi</option>
                                <option value="Bangalore">Bangalore</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Vehicle Type</label>
                            <select
                                name="vehicleType"
                                required
                                value={formData.vehicleType}
                                onChange={handleChange}
                                className="w-full h-10 px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            >
                                <option value="Bike">Bike (Motorcycle)</option>
                                <option value="Scooter">Scooter / Activa</option>
                                <option value="Bicycle">Bicycle</option>
                                <option value="EV">Electric Vehicle (EV)</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Average Daily Income (₹)</label>
                            <input
                                type="number"
                                name="averageDailyIncome"
                                required
                                min="100"
                                max="5000"
                                value={formData.averageDailyIncome}
                                onChange={handleChange}
                                placeholder="e.g. 500"
                                className="w-full h-10 px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            />
                        </div>

                    </CardContent>
                    <CardFooter className="justify-end">
                        <Button type="submit" disabled={loading} size="lg">
                            {loading ? 'Evaluating Risk...' : 'Complete Registration'}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default Onboarding;

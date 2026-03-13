import React, { useContext, useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Shield, Mail, Lock, User as UserIcon } from 'lucide-react';
import api from '../utils/api';

const Login = () => {
    const { user, login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isLoginView, setIsLoginView] = useState(true);
    
    // Form state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                navigate('/admin');
            } else if (user.isProfileComplete) {
                navigate('/dashboard');
            } else {
                navigate('/onboarding');
            }
        }
    }, [user, navigate]);

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const res = await api.post('/auth/google-login', {
                token: credentialResponse.credential,
            });
            login(res.data.user, res.data.token);

            if (res.data.user.role === 'admin') {
                navigate('/admin');
            } else if (res.data.user.isProfileComplete) {
                navigate('/dashboard');
            } else {
                navigate('/onboarding');
            }
        } catch (error) {
            console.error('Google Login Failed', error);
            setError('Google Login failed. Please try again.');
        }
    };

    const handleStandardAuth = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isLoginView ? '/auth/login' : '/auth/register';
            const payload = isLoginView ? { email, password } : { name, email, password };
            
            const res = await api.post(endpoint, payload);
            login(res.data.user, res.data.token);

            if (res.data.user.role === 'admin') {
                navigate('/admin');
            } else if (res.data.user.isProfileComplete) {
                navigate('/dashboard');
            } else {
                navigate('/onboarding');
            }
        } catch (err) {
            console.error('Authentication Error:', err);
            setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[85vh] py-10">
            <Card className="w-full max-w-md shadow-2xl border-border bg-card">
                <CardHeader className="text-center pb-2 pt-8">
                    <div className="mx-auto bg-primary/10 w-16 h-16 flex items-center justify-center rounded-full mb-4 border border-primary/20 shadow-sm shadow-primary/10">
                        <Shield className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
                        {isLoginView ? 'Welcome back' : 'Create an account'}
                    </CardTitle>
                    <p className="text-muted-foreground mt-2 text-sm">
                        {isLoginView ? 'Sign in to manage your income protection' : 'Sign up to start protecting your gig income'}
                    </p>
                </CardHeader>
                <CardContent className="px-8 pb-8 pt-4">
                    {error && (
                        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg mb-4 text-center border border-destructive/20 font-medium">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleStandardAuth} className="space-y-4 mb-6">
                        {!isLoginView && (
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-foreground">Full Name</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input 
                                        type="text" 
                                        required 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-muted-foreground" 
                                        placeholder="John Doe"
                                    />
                                </div>
                            </div>
                        )}
                        
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-foreground">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input 
                                    type="email" 
                                    required 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-muted-foreground" 
                                    placeholder="name@example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold text-foreground">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input 
                                    type="password" 
                                    required 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-muted-foreground" 
                                    placeholder="••••••••"
                                    minLength="6"
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg shadow-sm transition-all duration-200 mt-2 disabled:opacity-70 flex justify-center items-center"
                        >
                            {loading ? (
                                <div className="animate-spin h-5 w-5 border-2 border-primary-foreground border-t-transparent rounded-full"></div>
                            ) : (
                                isLoginView ? 'Sign in' : 'Create account'
                            )}
                        </button>
                    </form>

                    <div className="relative flex items-center mb-6">
                        <div className="flex-grow border-t border-border"></div>
                        <span className="flex-shrink-0 mx-4 text-muted-foreground text-xs uppercase font-medium tracking-wider">Or continue with</span>
                        <div className="flex-grow border-t border-border"></div>
                    </div>

                    <div className="flex justify-center">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => setError('Google Login Failed')}
                            useOneTap
                            theme="outline"
                            size="large"
                            width="300"
                        />
                    </div>

                    <div className="mt-8 text-center text-sm font-medium">
                        <span className="text-muted-foreground">
                            {isLoginView ? "Don't have an account? " : "Already have an account? "}
                        </span>
                        <button 
                            type="button" 
                            onClick={() => {
                                setIsLoginView(!isLoginView);
                                setError('');
                            }}
                            className="text-primary hover:text-primary/80 font-bold hover:underline transition-all"
                        >
                            {isLoginView ? 'Sign up' : 'Sign in'}
                        </button>
                    </div>

                    <div className="mt-6 text-center text-xs font-medium text-muted-foreground/60 max-w-xs mx-auto">
                        By continuing, you agree to our Terms of Service and Privacy Policy.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Login;

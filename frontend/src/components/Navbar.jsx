import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, Menu, X, LogOut, User as UserIcon } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-2">
                            <Shield className="h-8 w-8 text-brand-600" />
                            <span className="font-bold text-xl tracking-tight text-slate-900">ShieldGig</span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-6">
                        {user ? (
                            <>
                                <Link to="/dashboard" className="text-slate-600 hover:text-brand-600 font-medium">Dashboard</Link>
                                <Link to="/plans" className="text-slate-600 hover:text-brand-600 font-medium">Plans</Link>
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="text-slate-600 hover:text-brand-600 font-medium border-l border-slate-200 pl-4">Admin Hub</Link>
                                )}
                                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-slate-200">
                                    <div className="flex items-center gap-2">
                                        {user.profilePicture ? (
                                            <img src={user.profilePicture} alt="Profile" className="h-8 w-8 rounded-full border border-slate-200" />
                                        ) : (
                                            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                                                <UserIcon className="h-4 w-4 text-slate-500" />
                                            </div>
                                        )}
                                        <span className="text-sm font-medium text-slate-700">{user.displayName}</span>
                                    </div>
                                    <button onClick={handleLogout} className="text-slate-500 hover:text-red-600 transition-colors">
                                        <LogOut className="h-5 w-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="text-slate-600 hover:text-brand-600 font-medium">Log in</Link>
                                <Link to="/login" className="btn-primary">Get Started</Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="flex items-center md:hidden">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-slate-500 hover:text-slate-700 focus:outline-none">
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden border-t border-slate-200 bg-white">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {user ? (
                            <>
                                <div className="flex items-center gap-3 px-3 py-3 border-b border-slate-100 mb-2">
                                    {user.profilePicture ? (
                                        <img src={user.profilePicture} alt="Profile" className="h-10 w-10 rounded-full" />
                                    ) : (
                                        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                                            <UserIcon className="h-5 w-5 text-slate-500" />
                                        </div>
                                    )}
                                    <div>
                                        <div className="font-medium text-slate-800">{user.displayName}</div>
                                        <div className="text-sm text-slate-500">{user.email}</div>
                                    </div>
                                </div>
                                <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-brand-600 hover:bg-slate-50">Dashboard</Link>
                                <Link to="/plans" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-brand-600 hover:bg-slate-50">Plans</Link>
                                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 mt-4">
                                    Log out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-brand-600 hover:bg-slate-50">Log in</Link>
                                <Link to="/login" onClick={() => setIsOpen(false)} className="block w-full text-center mt-4 btn-primary">Get Started</Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;

import React, { useContext, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShieldCheck, Settings, LogOut, Briefcase, ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../App';

const Sidebar = () => {
    const { logout, user } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    let navLinks = [];

    if (user?.role === 'admin') {
        navLinks = [
            { name: 'Admin Hub', path: '/admin', icon: <Briefcase size={20} /> }
        ];
    } else {
        navLinks = [
            { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
            { name: 'Plans', path: '/plans', icon: <ShieldCheck size={20} /> },
        ];
    }

    return (
        <aside className={`${isCollapsed ? 'w-20' : 'w-64'} bg-card border-r border-border flex flex-col h-screen sticky top-0 transition-all duration-300 z-50`}>
            
            {/* Logo Area */}
            <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} gap-3 relative`}>
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary p-2 rounded-xl border border-primary/20">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    {!isCollapsed && <h1 className="font-bold text-xl tracking-tight text-foreground">ShieldGig<span className="text-primary">.</span></h1>}
                </div>
                <button 
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="absolute -right-3 top-8 bg-card border border-border rounded-full p-1 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                    {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-3 mt-6 space-y-1">
                {navLinks.map((link) => (
                    <NavLink
                        key={link.name}
                        to={link.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all duration-200 group ${
                                isActive 
                                ? 'bg-primary/10 text-primary relative before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-8 before:w-1 before:bg-primary before:rounded-r-full' 
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                            } ${isCollapsed ? 'justify-center' : ''}`
                        }
                        title={isCollapsed ? link.name : undefined}
                    >
                        <span className={isCollapsed ? '' : ''}>{link.icon}</span>
                        {!isCollapsed && <span>{link.name}</span>}
                    </NavLink>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className="p-4 space-y-2">
                {!isCollapsed && (
                    <div className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-4 text-primary-foreground mb-4 relative overflow-hidden shadow-lg shadow-primary/20">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white rounded-full blur-3xl opacity-10 -mr-10 -mt-10"></div>
                        <h4 className="font-bold text-sm mb-1 relative z-10">Upgrade to Pro</h4>
                        <p className="text-xs text-primary-foreground/80 mb-3 relative z-10">Get full access to analytics APIs.</p>
                        <button className="w-full py-1.5 bg-background text-foreground hover:bg-muted transition-colors rounded-md text-xs font-semibold relative z-10">
                            View Plans
                        </button>
                    </div>
                )}

                <div className="border-t border-border pt-4 space-y-1">
                    <button 
                        onClick={toggleTheme}
                        className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted font-medium transition-colors ${isCollapsed ? 'justify-center' : ''}`}
                        title={isCollapsed ? "Toggle Theme" : undefined}
                    >
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        {!isCollapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
                    </button>
                    <button className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted font-medium transition-colors ${isCollapsed ? 'justify-center' : ''}`} title={isCollapsed ? "Settings" : undefined}>
                        <Settings size={20} />
                        {!isCollapsed && <span>Settings</span>}
                    </button>
                    <button 
                        onClick={handleLogout}
                        className={`flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-medium transition-colors ${isCollapsed ? 'justify-center' : ''}`}
                        title={isCollapsed ? "Log out" : undefined}
                    >
                        <LogOut size={20} />
                        {!isCollapsed && <span>Log out</span>}
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

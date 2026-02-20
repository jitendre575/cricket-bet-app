import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Trophy, Wallet, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user } = useAuth();

    const navItems = [
        { name: 'Home', path: '/', icon: <Home size={20} /> },
        { name: 'My Bets', path: '/my-bets', icon: <Trophy size={20} /> },
        { name: 'Wallet', path: '/wallet', icon: <Wallet size={20} /> },
        { name: 'Profile', path: '/profile', icon: <User size={20} /> },
    ];

    if (user?.isAdmin) {
        navItems.push({ name: 'Admin', path: '/admin', icon: <ShieldCheck size={20} /> });
    }

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-[#1a1a1a] border-t border-white/10 px-4 py-2 flex justify-around items-center z-50 sm:top-0 sm:bottom-auto sm:border-t-0 sm:border-b sm:bg-[#0f0f0f]/80 sm:backdrop-blur-lg">
            <div className="hidden sm:block text-2xl font-black italic tracking-tighter text-[#d71921] mr-8">
                CRIC<span className="text-white">WIN</span>
            </div>
            <div className="flex w-full sm:w-auto justify-around sm:gap-8">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium transition-colors ${isActive ? 'text-[#d71921]' : 'text-gray-400 hover:text-white'
                            }`
                        }
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </div>
            <div className="hidden sm:flex items-center gap-4">
                {user ? (
                    <div className="flex items-center gap-3 bg-white/5 px-4 py-1.5 rounded-full border border-white/10">
                        <span className="text-sm font-bold text-[#ffcc00]">₹{user.walletBalance.toFixed(2)}</span>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-yellow-500 flex items-center justify-center text-xs font-bold">
                            {user.name[0]}
                        </div>
                    </div>
                ) : (
                    <NavLink to="/login" className="btn-primary text-sm py-2 px-6">Login</NavLink>
                )}
            </div>
        </nav>
    );
};

export default Navbar;

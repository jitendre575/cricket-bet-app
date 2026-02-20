import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
    User, Mail, Wallet, History,
    Share2, ShieldCheck, LogOut, ChevronRight,
    Trophy, Swords, Zap
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const Profile = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ totalBets: 0, wins: 0, totalWinnings: 0 });

    useEffect(() => {
        fetchUserStats();
    }, []);

    const fetchUserStats = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/bets/my-bets', config);
            const wins = data.filter(b => b.status === 'win').length;
            const totalWinnings = data.filter(b => b.status === 'win').reduce((acc, b) => acc + b.potentialReturn, 0);
            setStats({ totalBets: data.length, wins, totalWinnings });
        } catch (error) {
            console.error(error);
        }
    };

    const handleCopyReferral = () => {
        navigator.clipboard.writeText(user.referralCode || 'CRICWIN-USER');
        toast.success('Referral code copied!');
    };

    return (
        <div className="pb-24 pt-6 sm:pt-24 container max-w-lg mx-auto">
            <header className="mb-10 text-center">
                <div className="relative inline-block mb-4">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#d71921] to-red-900 flex items-center justify-center text-4xl font-black italic text-white shadow-2xl shadow-red-600/30 border-2 border-white/10">
                        {user.name[0]}
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-black px-2 py-1 rounded-lg text-[10px] font-black italic tracking-widest shadow-xl">
                        PRO
                    </div>
                </div>
                <h1 className="text-3xl font-black italic tracking-tighter uppercase">{user.name}</h1>
                <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-1 italic">{user.email}</p>
            </header>

            <div className="grid grid-cols-3 gap-3 mb-10 text-center">
                <div className="glass-card p-4">
                    <div className="text-[10px] font-black text-gray-500 uppercase mb-1">Bets</div>
                    <div className="text-xl font-black">{stats.totalBets}</div>
                </div>
                <div className="glass-card p-4">
                    <div className="text-[10px] font-black text-gray-500 uppercase mb-1">Wins</div>
                    <div className="text-xl font-black text-green-400">{stats.wins}</div>
                </div>
                <div className="glass-card p-4">
                    <div className="text-[10px] font-black text-gray-500 uppercase mb-1">Win Rate</div>
                    <div className="text-xl font-black text-[#ffcc00]">
                        {stats.totalBets > 0 ? ((stats.wins / stats.totalBets) * 100).toFixed(0) : 0}%
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <div className="text-xs font-black text-gray-500 uppercase tracking-widest pl-2 italic">Account Settings</div>

                <div className="glass-card divide-y divide-white/5 overflow-hidden">
                    <div className="p-4 flex items-center justify-between hover:bg-white/5 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">
                                <Wallet size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-black italic">Wallet Balance</div>
                                <div className="text-xs text-green-400 font-black">₹{user.walletBalance.toFixed(2)}</div>
                            </div>
                        </div>
                        <ChevronRight className="text-gray-700 group-hover:text-white transition-colors" size={20} />
                    </div>

                    <div onClick={handleCopyReferral} className="p-4 flex items-center justify-between hover:bg-white/5 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                                <Share2 size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-black italic">Refer & Earn</div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Code: {user.referralCode}</div>
                            </div>
                        </div>
                        <ChevronRight className="text-gray-700 group-hover:text-white transition-colors" size={20} />
                    </div>

                    <div className="p-4 flex items-center justify-between hover:bg-white/5 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-black italic">Security & KYC</div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Account verified</div>
                            </div>
                        </div>
                        <ChevronRight className="text-gray-700 group-hover:text-white transition-colors" size={20} />
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        onClick={logout}
                        className="w-full glass-card p-4 flex items-center justify-center gap-3 text-red-500 font-black italic tracking-tighter hover:bg-red-500/10 transition-all border-red-500/10"
                    >
                        <LogOut size={20} /> LOGOUT
                    </button>
                </div>
            </div>

            <div className="mt-12 p-6 glass-card border-[#d71921]/20 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 opacity-5">
                    <Zap size={150} />
                </div>
                <h4 className="text-lg font-black italic italic mb-2 tracking-tighter">REFERRAL BONUS</h4>
                <p className="text-xs text-gray-500 font-medium mb-4">Share your link with your friends and get ₹50 bonus on every first deposit they make.</p>
                <button className="w-full bg-white/5 border border-white/10 p-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Invite Friends</button>
            </div>
        </div>
    );
};

export default Profile;

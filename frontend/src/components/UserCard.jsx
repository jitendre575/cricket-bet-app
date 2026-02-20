import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Wallet, Calendar, Trophy, AlertCircle, Ban, Trash2, Plus, Minus } from 'lucide-react';

const UserCard = ({ user, onStatusUpdate, onDelete, onWalletAdjust }) => {
    const isActive = user.status === 'active';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card overflow-hidden flex flex-col h-full border-white/5 hover:border-[#d71921]/30 transition-all group"
        >
            <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-white/10 flex items-center justify-center text-xl font-black text-[#d71921]">
                            {user.name[0]}
                        </div>
                        <div>
                            <h4 className="font-black text-white leading-tight">{user.name}</h4>
                            <div className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                                <Mail size={10} /> {user.email}
                            </div>
                        </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-tighter ${isActive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {user.status}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <div className="text-[10px] text-gray-500 font-bold uppercase mb-1 flex items-center gap-1">
                            <Wallet size={10} /> Balance
                        </div>
                        <div className="text-sm font-black text-[#ffcc00]">₹{user.walletBalance.toFixed(2)}</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <div className="text-[10px] text-gray-500 font-bold uppercase mb-1 flex items-center gap-1">
                            <Trophy size={10} /> Total Bets
                        </div>
                        <div className="text-sm font-black text-white">{user.totalBets || 0}</div>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold">
                        <Calendar size={12} /> Last Activity: {new Date(user.lastLoginAt || user.updatedAt).toLocaleDateString()}
                    </div>
                    {user.betTeams && user.betTeams.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                            {user.betTeams.slice(0, 3).map((team, i) => (
                                <span key={i} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[8px] font-black text-gray-400 uppercase">
                                    {team}
                                </span>
                            ))}
                            {user.betTeams.length > 3 && <span className="text-[8px] text-gray-500 font-bold">+{user.betTeams.length - 3} more</span>}
                        </div>
                    )}
                </div>
            </div>

            <div className="p-3 bg-white/5 border-t border-white/5 grid grid-cols-4 gap-2">
                <button
                    onClick={() => onWalletAdjust(user, 'add')}
                    className="flex items-center justify-center p-2 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-all"
                    title="Add Funds"
                >
                    <Plus size={16} />
                </button>
                <button
                    onClick={() => onWalletAdjust(user, 'deduct')}
                    className="flex items-center justify-center p-2 rounded-lg bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-white transition-all"
                    title="Deduct Funds"
                >
                    <Minus size={16} />
                </button>
                <button
                    onClick={() => onStatusUpdate(user._id, isActive ? 'blocked' : 'active')}
                    className={`flex items-center justify-center p-2 rounded-lg transition-all ${isActive ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white' : 'bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white'}`}
                    title={isActive ? 'Block User' : 'Unblock User'}
                >
                    <Ban size={16} />
                </button>
                <button
                    onClick={() => onDelete(user._id)}
                    className="flex items-center justify-center p-2 rounded-lg bg-gray-500/10 text-gray-400 hover:bg-gray-700 hover:text-white transition-all"
                    title="Delete User"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </motion.div>
    );
};

export default UserCard;

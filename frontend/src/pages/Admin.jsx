import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Trophy, DollarSign, Activity,
    Shield, RefreshCw, ChevronRight, X,
    LayoutDashboard, UserCircle, History, Settings, LogOut
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import UserCard from '../components/UserCard';

const Admin = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({});
    const [matches, setMatches] = useState([]);
    const [users, setUsers] = useState([]);
    const [bets, setBets] = useState([]);
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    // Modals
    const [walletModal, setWalletModal] = useState({ show: false, user: null, action: 'add', amount: '' });

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            if (activeTab === 'overview') {
                const [sRes, mRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/admin/analytics', config),
                    axios.get('http://localhost:5000/api/matches', config)
                ]);
                setStats(sRes.data);
                setMatches(mRes.data);
            } else if (activeTab === 'users') {
                const res = await axios.get('http://localhost:5000/api/admin/users', config);
                setUsers(res.data);
            } else if (activeTab === 'bets') {
                const res = await axios.get('http://localhost:5000/api/admin/bets', config);
                setBets(res.data);
            } else if (activeTab === 'withdrawals') {
                const res = await axios.get('http://localhost:5000/api/admin/withdrawals', config);
                setWithdrawals(res.data);
            }
        } catch (error) {
            toast.error('Failed to fetch admin data');
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            await axios.post('http://localhost:5000/api/matches/sync', {}, config);
            toast.success('Matches synced!');
            fetchData();
        } catch (error) { toast.error('Sync failed'); }
    };

    const handleUserStatus = async (userId, status) => {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            await axios.put(`http://localhost:5000/api/admin/users/${userId}/status`, { status }, config);
            toast.success(`User ${status}`);
            setUsers(users.map(u => u._id === userId ? { ...u, status } : u));
        } catch (error) { toast.error('Update failed'); }
    };

    const handleUserDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, config);
            toast.success('User deleted');
            setUsers(users.filter(u => u._id !== userId));
        } catch (error) { toast.error('Delete failed'); }
    };

    const handleWalletAdjust = async () => {
        const { user: targetUser, action, amount } = walletModal;
        if (!amount || amount <= 0) return toast.error('Invalid amount');
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            await axios.post(`http://localhost:5000/api/admin/users/${targetUser._id}/wallet`, { amount, action }, config);
            toast.success('Wallet updated');
            setUsers(users.map(u => u._id === targetUser._id ? {
                ...u,
                walletBalance: action === 'add' ? u.walletBalance + Number(amount) : u.walletBalance - Number(amount)
            } : u));
            setWalletModal({ show: false, user: null, action: 'add', amount: '' });
        } catch (error) { toast.error('Adjustment failed'); }
    };

    const handleProcessResult = async (matchId, winner, special) => {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            await axios.post(`http://localhost:5000/api/admin/matches/${matchId}/process`, {
                winnerTeam: winner,
                specialFeatureWin: special
            }, config);
            toast.success('Payouts distributed!');
            fetchData();
        } catch (error) { toast.error('Processing failed'); }
    };

    const handleProcessWithdrawal = async (id, status) => {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        try {
            await axios.post(`http://localhost:5000/api/admin/withdrawals/${id}/approve`, { status }, config);
            toast.success(`Withdrawal ${status}`);
            setWithdrawals(withdrawals.filter(w => w._id !== id));
        } catch (error) { toast.error('Action failed'); }
    };

    const tabs = [
        { id: 'overview', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
        { id: 'users', name: 'User Management', icon: <UserCircle size={18} /> },
        { id: 'bets', name: 'Bet Statistics', icon: <History size={18} /> },
        { id: 'withdrawals', name: 'Requests', icon: <DollarSign size={18} /> },
    ];

    if (!user?.isAdmin) return <div className="p-12 text-center text-red-500 font-black">UNAUTHORIZED ACCESS</div>;

    return (
        <div className="min-h-screen bg-[#0f0f0f] pb-24 lg:pb-0 lg:pl-64">
            {/* Sidebar Desktop / Bottom Nav Mobile */}
            <aside className="fixed bottom-0 left-0 right-0 lg:top-0 lg:bottom-0 lg:left-0 lg:w-64 bg-[#1a1a1a] border-t lg:border-t-0 lg:border-r border-white/5 z-50 flex lg:flex-col overflow-x-auto lg:overflow-x-hidden">
                <div className="hidden lg:flex p-8 flex-col gap-2">
                    <h2 className="text-2xl font-black italic text-[#d71921] mb-8">ADMIN<span className="text-white">SYS</span></h2>
                </div>

                <div className="flex lg:flex-col items-center lg:items-stretch lg:px-4 w-full h-16 lg:h-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col lg:flex-row flex-1 items-center gap-1 lg:gap-3 py-3 lg:px-4 lg:py-4 transition-all ${activeTab === tab.id
                                ? 'text-[#d71921] bg-red-500/5 font-black border-t-2 lg:border-t-0 lg:border-l-2 border-[#d71921]'
                                : 'text-gray-500 hover:text-white font-bold'
                                }`}
                        >
                            {tab.icon}
                            <span className="text-[10px] lg:text-sm uppercase tracking-wider">{tab.name}</span>
                        </button>
                    ))}
                    <button
                        onClick={logout}
                        className="flex flex-col lg:flex-row flex-1 items-center gap-1 lg:gap-3 py-3 lg:px-4 lg:py-4 text-gray-500 hover:text-red-500 transition-all lg:mt-auto"
                    >
                        <LogOut size={18} />
                        <span className="text-[10px] lg:text-sm uppercase tracking-wider">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="p-6 lg:p-10 container mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 mt-10 lg:mt-0">
                    <div>
                        <h1 className="text-3xl font-black italic tracking-tighter uppercase">{activeTab}</h1>
                        <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mt-1">
                            {user.name} • Master Control
                        </p>
                    </div>
                    {activeTab === 'overview' && (
                        <button onClick={handleSync} className="btn-secondary text-[10px] p-4 flex items-center gap-2">
                            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> SYNC LIVE DATA
                        </button>
                    )}
                </header>

                {activeTab === 'overview' && (
                    <div className="space-y-10">
                        {/* Stats Widgets */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { label: 'Total Users', value: stats.totalUsers || 0, icon: <Users />, color: 'blue' },
                                { label: 'Active Bets', value: stats.totalBets || 0, icon: <Activity />, color: 'red' },
                                { label: 'Revenue', value: `₹${(stats.revenue || 0).toFixed(0)}`, icon: <DollarSign />, color: 'green' },
                                { label: 'Deposits', value: `₹${(stats.totalDeposits || 0).toFixed(0)}`, icon: <Shield />, color: 'purple' }
                            ].map((s, i) => (
                                <motion.div key={i} whileHover={{ y: -5 }} className="glass-card p-6 border-white/5 relative overflow-hidden">
                                    <div className={`absolute top-0 right-0 p-4 opacity-5 text-${s.color}-500`}>{s.icon}</div>
                                    <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{s.label}</div>
                                    <div className="text-2xl font-black italic">{s.value || 0}</div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Recent Matches */}
                        <section>
                            <h3 className="text-xl font-black mb-6 flex items-center gap-2 italic">
                                <Activity size={20} className="text-[#d71921]" /> LIVE CONTROLS
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {matches.map(m => (
                                    <div key={m._id} className="glass-card overflow-hidden">
                                        <div className="p-4 bg-white/5 flex justify-between items-center border-b border-white/5">
                                            <span className="text-[10px] font-black text-gray-500 uppercase">{m.series}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded font-black ${m.status === 'live' ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-800 text-gray-400'}`}>
                                                {m.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="p-6">
                                            <div className="flex justify-between items-center mb-6">
                                                <div className="text-center">
                                                    <div className="text-lg font-black">{m.team1.name}</div>
                                                    <div className="text-[10px] text-[#ffcc00] font-black">x{m.team1.odds.toFixed(2)}</div>
                                                </div>
                                                <div className="text-[10px] font-bold text-gray-600">VS</div>
                                                <div className="text-center">
                                                    <div className="text-lg font-black">{m.team2.name}</div>
                                                    <div className="text-[10px] text-[#ffcc00] font-black">x{m.team2.odds.toFixed(2)}</div>
                                                </div>
                                            </div>
                                            {m.status !== 'completed' && (
                                                <div className="space-y-2">
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <button onClick={() => handleProcessResult(m._id, m.team1.name, false)} className="bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/20 py-3 rounded-xl text-[10px] font-black">SET {m.team1.name} WIN</button>
                                                        <button onClick={() => handleProcessResult(m._id, m.team2.name, false)} className="bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/20 py-3 rounded-xl text-[10px] font-black">SET {m.team2.name} WIN</button>
                                                    </div>
                                                    <button onClick={() => handleProcessResult(m._id, m.team1.name, true)} className="w-full bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 py-3 rounded-xl text-[10px] font-black">SET WINNER + SPECIAL ROUND WIN</button>
                                                </div>
                                            )}
                                            {m.result && <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5 mt-2 font-black text-[#ffcc00] italic">WINNER: {m.result}</div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {users.map(u => (
                            <UserCard
                                key={u._id}
                                user={u}
                                onStatusUpdate={handleUserStatus}
                                onDelete={handleUserDelete}
                                onWalletAdjust={(user, action) => setWalletModal({ show: true, user, action, amount: '' })}
                            />
                        ))}
                    </div>
                )}

                {activeTab === 'bets' && (
                    <div className="glass-card overflow-hidden border-white/5">
                        <div className="overflow-x-auto text-sm">
                            <table className="w-full text-left">
                                <thead className="bg-white/5 text-[10px] uppercase font-black text-gray-500">
                                    <tr>
                                        <th className="p-4">User</th>
                                        <th className="p-4">Match / Team</th>
                                        <th className="p-4">Amount</th>
                                        <th className="p-4">Potential</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Placed At</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {bets.map(bet => (
                                        <tr key={bet._id} className="hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="font-bold">{bet.userId?.name}</div>
                                                <div className="text-[10px] text-gray-500">{bet.userId?.email}</div>
                                            </td>
                                            <td className="p-4">
                                                <div className="font-bold">{bet.matchId?.name}</div>
                                                <div className="text-[10px] text-[#ffcc00] font-black capitalize">{bet.teamSelected} ({bet.type.replace('_', ' ')})</div>
                                            </td>
                                            <td className="p-4 font-black">₹{bet.amount}</td>
                                            <td className="p-4 font-black text-green-400">₹{bet.potentialReturn.toFixed(1)}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${bet.status === 'win' ? 'text-green-500 bg-green-500/10' :
                                                    bet.status === 'loss' ? 'text-red-500 bg-red-500/10' : 'text-yellow-500 bg-yellow-500/10'
                                                    }`}>
                                                    {bet.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-xs text-gray-500 font-medium">{new Date(bet.createdAt).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'withdrawals' && (
                    <div className="space-y-4 max-w-2xl">
                        {withdrawals.length === 0 ? (
                            <div className="p-20 text-center glass-card text-gray-500 italic font-bold">No pending requests</div>
                        ) : (
                            withdrawals.map(w => (
                                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} key={w._id} className="glass-card p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-[#ffcc00]">
                                            <DollarSign />
                                        </div>
                                        <div>
                                            <div className="font-black text-lg">{w.userId?.name}</div>
                                            <div className="text-xs text-gray-500">{w.userId?.email}</div>
                                        </div>
                                    </div>
                                    <div className="text-center sm:text-right">
                                        <div className="text-2xl font-black text-red-500 tracking-tighter italic">₹{w.amount.toFixed(2)}</div>
                                        <div className="flex gap-2 mt-2">
                                            <button onClick={() => handleProcessWithdrawal(w._id, 'approved')} className="bg-green-500 px-6 py-2 rounded-xl text-[10px] font-black hover:bg-green-600 shadow-lg shadow-green-600/20">APPROVE</button>
                                            <button onClick={() => handleProcessWithdrawal(w._id, 'rejected')} className="bg-white/5 border border-white/10 px-6 py-2 rounded-xl text-[10px] font-black">REJECT</button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                )}
            </main>

            {/* Wallet Adjustment Modal */}
            <AnimatePresence>
                {walletModal.show && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-md bg-[#1a1a1a] rounded-3xl border border-white/5 p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-black italic tracking-tighter">WALLET ADJUSTMENT</h3>
                                <button onClick={() => setWalletModal({ show: false, user: null, action: 'add', amount: '' })}><X /></button>
                            </div>
                            <div className="text-center mb-8">
                                <div className="text-sm text-gray-500 font-bold mb-1 uppercase tracking-widest">{walletModal.user.name}</div>
                                <div className="text-2xl font-black">Current: ₹{walletModal.user.walletBalance.toFixed(2)}</div>
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase flex justify-between mb-2 tracking-widest">Amount to {walletModal.action}</label>
                                    <input
                                        type="number"
                                        value={walletModal.amount}
                                        onChange={(e) => setWalletModal({ ...walletModal, amount: e.target.value })}
                                        className="w-full bg-[#0f0f0f] border border-white/10 p-4 rounded-xl font-black text-2xl text-center outline-none focus:border-[#d71921]"
                                        placeholder="0.00"
                                    />
                                </div>
                                <button onClick={handleWalletAdjust} className="w-full btn-primary py-4 text-lg">
                                    CONFIRM {walletModal.action.toUpperCase()}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Admin;

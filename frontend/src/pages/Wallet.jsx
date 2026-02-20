import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Plus, Minus, History, CreditCard, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Wallet = () => {
    const { user, updateWallet } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionAmount, setActionAmount] = useState('');

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/wallet/transactions', config);
            setTransactions(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeposit = async () => {
        if (!actionAmount || actionAmount <= 0) return toast.error('Enter valid amount');
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.post('http://localhost:5000/api/wallet/deposit', {
                amount: actionAmount,
                reference: 'DEMO-' + Date.now()
            }, config);
            toast.success('Money added to wallet!');
            updateWallet(data.walletBalance);
            fetchTransactions();
            setActionAmount('');
        } catch (error) {
            toast.error('Deposit failed');
        }
    };

    const handleWithdraw = async () => {
        if (!actionAmount || actionAmount <= 0) return toast.error('Enter valid amount');
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.post('http://localhost:5000/api/wallet/withdraw', { amount: actionAmount }, config);
            toast.success('Withdrawal request sent!');
            updateWallet(data.walletBalance);
            fetchTransactions();
            setActionAmount('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Withdrawal failed');
        }
    };

    return (
        <div className="pb-24 pt-6 sm:pt-24 container max-w-lg mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter mb-2">MY <span className="text-[#d71921]">WALLET</span></h1>
                <p className="text-gray-400 text-sm font-medium">Manage your funds and winnings.</p>
            </header>

            <div className="bg-gradient-to-br from-[#d71921] to-[#6a0d10] p-8 rounded-3xl shadow-2xl shadow-red-600/20 mb-8 overflow-hidden relative">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <CreditCard size={120} />
                </div>
                <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Total Balance</span>
                <div className="text-5xl font-black mt-2 tracking-tighter italic">₹{user.walletBalance.toFixed(2)}</div>
                <div className="mt-8 flex gap-4">
                    <button onClick={() => setActionAmount('1000')} className="bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-black">₹1000</button>
                    <button onClick={() => setActionAmount('5000')} className="bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-black">₹5000</button>
                </div>
            </div>

            <div className="glass-card p-6 mb-8">
                <div className="mb-6">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Enter Amount (₹)</label>
                    <input
                        type="number"
                        value={actionAmount}
                        onChange={(e) => setActionAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-[#0f0f0f] border border-white/10 p-4 rounded-xl font-black text-2xl outline-none focus:border-[#d71921]"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={handleDeposit} className="btn-primary flex items-center justify-center gap-2">
                        <Plus size={20} /> DEPOSIT
                    </button>
                    <button onClick={handleWithdraw} className="btn-secondary flex items-center justify-center gap-2">
                        <Minus size={20} /> WITHDRAW
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-400 pl-2">
                    <History size={16} /> TRANSACTION HISTORY
                </div>
                {loading ? (
                    <div className="p-12 text-center text-gray-500 font-bold">Loading...</div>
                ) : transactions.length === 0 ? (
                    <div className="glass-card p-12 text-center text-gray-500 font-bold italic">No transactions yet.</div>
                ) : (
                    transactions.map(tx => (
                        <div key={tx._id} className="glass-card p-4 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'deposit' || tx.type === 'bet_win' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                                    }`}>
                                    {tx.type === 'deposit' || tx.type === 'bet_win' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                                </div>
                                <div>
                                    <div className="font-bold text-sm capitalize">{tx.type.replace('_', ' ')}</div>
                                    <div className="text-[10px] text-gray-500 font-medium">{new Date(tx.createdAt).toLocaleDateString()}</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`font-black ${tx.type === 'deposit' || tx.type === 'bet_win' ? 'text-green-400' : 'text-red-400'}`}>
                                    {tx.type === 'deposit' || tx.type === 'bet_win' ? '+' : '-'} ₹{tx.amount.toFixed(2)}
                                </div>
                                <div className={`text-[10px] font-black uppercase ${tx.status === 'completed' ? 'text-blue-400' : tx.status === 'pending' ? 'text-yellow-400' : 'text-red-400'
                                    }`}>{tx.status}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Wallet;

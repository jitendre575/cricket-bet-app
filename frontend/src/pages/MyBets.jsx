import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Trophy, Clock, CheckCircle2, XCircle, AlertCircle, ChevronRight } from 'lucide-react';

const MyBets = () => {
    const { user } = useAuth();
    const [bets, setBets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBets();
    }, []);

    const fetchBets = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/bets/my-bets', config);
            setBets(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'win': return { bg: 'bg-green-500/10', text: 'text-green-500', icon: <CheckCircle2 size={12} /> };
            case 'loss': return { bg: 'bg-red-500/10', text: 'text-red-500', icon: <XCircle size={12} /> };
            default: return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', icon: <Clock size={12} /> };
        }
    };

    return (
        <div className="pb-24 pt-6 sm:pt-24 container max-w-lg mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter mb-2">MY <span className="text-[#d71921]">BETS</span></h1>
                <p className="text-gray-400 text-sm font-medium">History of all your placed bets.</p>
            </header>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-32 glass-card animate-pulse"></div>
                    ))}
                </div>
            ) : bets.length === 0 ? (
                <div className="glass-card p-12 text-center text-gray-500 font-bold italic">
                    <Trophy size={48} className="mx-auto mb-4 opacity-10" />
                    No bets placed yet. Start winning today!
                </div>
            ) : (
                <div className="space-y-4">
                    {bets.map((bet, i) => {
                        const styles = getStatusStyles(bet.status);
                        return (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                key={bet._id}
                                className="glass-card p-5 relative overflow-hidden group hover:border-white/20 transition-all"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{bet.matchId?.series || 'Match Ended'}</div>
                                        <h4 className="font-black italic text-lg leading-tight uppercase">{bet.matchId?.name || 'Archived Match'}</h4>
                                    </div>
                                    <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase ${styles.bg} ${styles.text}`}>
                                        {styles.icon} {bet.status}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-4">
                                    <div>
                                        <div className="text-[8px] font-black text-gray-500 uppercase">Selection</div>
                                        <div className="text-sm font-black italic uppercase text-white truncate">{bet.teamSelected}</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-[8px] font-black text-gray-500 uppercase">Amount</div>
                                        <div className="text-sm font-black italic text-gray-400">₹{bet.amount}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[8px] font-black text-gray-500 uppercase">Potential</div>
                                        <div className="text-sm font-black italic text-[#ffcc00]">₹{bet.potentialReturn.toFixed(1)}</div>
                                    </div>
                                </div>

                                {bet.status === 'pending' && (
                                    <div className="absolute bottom-0 left-0 h-1 bg-yellow-500/30 w-full overflow-hidden">
                                        <div className="h-full bg-yellow-500 animate-[shimmer_2s_infinite]"></div>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyBets;

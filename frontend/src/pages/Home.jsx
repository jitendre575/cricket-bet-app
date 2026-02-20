import React, { useEffect, useState } from 'react';
import axios from 'axios';
import MatchCard from '../components/MatchCard';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import SkeletonMatchCard from '../components/SkeletonMatchCard';

const Home = () => {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user, updateWallet } = useAuth();
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [isPlacingBet, setIsPlacingBet] = useState(false);
    const [betAmount, setBetAmount] = useState(100);
    const [betType, setBetType] = useState('winner');
    const [teamSelected, setTeamSelected] = useState('');

    useEffect(() => {
        fetchMatches();
    }, []);

    const fetchMatches = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('http://localhost:5000/api/matches');
            setMatches(data);
        } catch (error) {
            console.error(error);
        } finally {
            setTimeout(() => setLoading(false), 800); // Small delay for smooth transition
        }
    };

    const handleBetClick = (match, team, type = 'winner') => {
        if (!user) {
            toast.error('Please login to place a bet');
            return;
        }
        setSelectedMatch(match);
        setTeamSelected(team);
        setBetType(type);
    };

    const placeBet = async () => {
        if (user.walletBalance < betAmount) {
            toast.error('Insufficient wallet balance');
            return;
        }

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post('http://localhost:5000/api/bets', {
                matchId: selectedMatch._id,
                teamSelected,
                amount: betAmount,
                type: betType
            }, config);

            toast.success('Bet placed successfully!');
            updateWallet(user.walletBalance - betAmount);
            setSelectedMatch(null);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to place bet');
        }
    };

    return (
        <div className="pb-24 pt-6 sm:pt-24 container max-w-lg mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter mb-2">
                    LATEST <span className="text-[#d71921]">MATCHES</span>
                </h1>
                <p className="text-gray-400 text-sm font-medium">Bet on your favorite teams and win big.</p>
            </header>

            {loading ? (
                <div className="space-y-6">
                    {[1, 2, 3].map(i => <SkeletonMatchCard key={i} />)}
                </div>
            ) : (
                <div className="space-y-6">
                    {matches.length === 0 ? (
                        <div className="glass-card p-12 text-center text-gray-500 font-bold">
                            No matches found.
                        </div>
                    ) : (
                        matches.map(match => (
                            <MatchCard key={match._id} match={match} onBetClick={handleBetClick} />
                        ))
                    )}
                </div>
            )}

            {/* Bet Modal */}
            {selectedMatch && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm">
                    <motion.div
                        initial={{ y: 100 }}
                        animate={{ y: 0 }}
                        className="w-full max-w-md bg-[#1a1a1a] rounded-t-3xl sm:rounded-3xl border-t sm:border border-white/10 overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-black italic">PLACE BET</h3>
                                <button onClick={() => setSelectedMatch(null)} className="text-gray-400 hover:text-white">✕</button>
                            </div>

                            <div className="bg-white/5 p-4 rounded-2xl border border-white/5 mb-6">
                                <span className="text-[10px] font-black text-[#d71921] uppercase tracking-widest">{selectedMatch.name}</span>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="font-bold text-gray-300">
                                        {betType === 'special_4over' ? 'Special: Six in 4 Overs' : `Winner: ${teamSelected}`}
                                    </span>
                                    <span className="font-black text-[#ffcc00]">
                                        x{betType === 'special_4over' ? '2.00' : (teamSelected === selectedMatch.team1.name ? selectedMatch.team1.odds : selectedMatch.team2.odds).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="text-xs font-bold text-gray-500 uppercase flex justify-between mb-2">
                                    <span>Bet Amount</span>
                                    <span>Balance: ₹{user.walletBalance.toFixed(2)}</span>
                                </label>
                                <div className="grid grid-cols-4 gap-2 mb-4">
                                    {[100, 500, 1000, 5000].map(amt => (
                                        <button
                                            key={amt}
                                            onClick={() => setBetAmount(amt)}
                                            className={`py-2 rounded-xl text-xs font-black transition-all ${betAmount === amt ? 'bg-[#d71921] text-white shadow-lg shadow-red-600/20' : 'bg-white/5 text-gray-400 border border-white/5'}`}
                                        >
                                            ₹{amt}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    type="number"
                                    value={betAmount}
                                    onChange={(e) => setBetAmount(parseInt(e.target.value) || 0)}
                                    className="w-full bg-[#0f0f0f] border border-white/10 p-4 rounded-xl font-black text-xl text-center outline-none focus:border-[#d71921]"
                                />
                            </div>

                            <div className="flex justify-between items-center mb-6 px-2">
                                <span className="text-gray-400 font-bold text-sm">Potential Return</span>
                                <span className="text-2xl font-black text-green-400">
                                    ₹{(betAmount * (betType === 'special_4over' ? 2 : (teamSelected === selectedMatch.team1.name ? selectedMatch.team1.odds : selectedMatch.team2.odds))).toFixed(2)}
                                </span>
                            </div>

                            <button
                                onClick={placeBet}
                                className="w-full btn-primary py-4 text-lg"
                            >
                                CONFIRM BET
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Home;

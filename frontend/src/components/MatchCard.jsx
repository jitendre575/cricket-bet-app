import React from 'react';
import { motion } from 'framer-motion';

const MatchCard = ({ match, onBetClick, skeleton }) => {
    if (skeleton) return <div className="glass-card h-[350px] animate-pulse bg-white/5 rounded-2xl"></div>;
    const isLive = match.status === 'live';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card overflow-hidden hover:border-[#d71921]/50 transition-colors"
        >
            <div className="p-4 bg-white/5 flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <span>{match.series}</span>
                {isLive && (
                    <span className="flex items-center gap-1 text-red-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                        LIVE
                    </span>
                )}
            </div>

            <div className="p-6">
                <div className="flex justify-between items-center gap-4">
                    <div className="flex flex-col items-center gap-2 flex-1">
                        <img src={match.team1.img} alt={match.team1.name} className="w-12 h-12 object-contain" />
                        <span className="font-black text-lg">{match.team1.name}</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <span className="text-gray-500 font-bold text-xs italic">VS</span>
                        {isLive && <span className="text-xs font-bold text-green-400">{match.score}</span>}
                    </div>

                    <div className="flex flex-col items-center gap-2 flex-1">
                        <img src={match.team2.img} alt={match.team2.name} className="w-12 h-12 object-contain" />
                        <span className="font-black text-lg">{match.team2.name}</span>
                    </div>
                </div>

                <div className="mt-6 flex gap-3">
                    <button
                        onClick={() => onBetClick(match, match.team1.name)}
                        className="flex-1 flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group"
                    >
                        <span className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-tight group-hover:text-white ">{match.team1.name} Wins</span>
                        <span className="text-[#ffcc00] font-black">x{match.team1.odds.toFixed(2)}</span>
                    </button>
                    <button
                        onClick={() => onBetClick(match, match.team2.name)}
                        className="flex-1 flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group"
                    >
                        <span className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-tight group-hover:text-white">{match.team2.name} Wins</span>
                        <span className="text-[#ffcc00] font-black">x{match.team2.odds.toFixed(2)}</span>
                    </button>
                </div>

                <div className="mt-3">
                    <button
                        onClick={() => onBetClick(match, 'SixIn4Overs', 'special_4over')}
                        className="w-full flex justify-between items-center px-4 py-3 rounded-xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/30 hover:from-purple-900/60 transition-all"
                    >
                        <div className="flex flex-col items-start">
                            <span className="text-[10px] font-black text-purple-200">SPECIAL</span>
                            <span className="text-xs font-bold">Six in First 4 Overs?</span>
                        </div>
                        <span className="text-[#ffcc00] font-black">x2.00</span>
                    </button>
                </div>
            </div>

            <div className="px-6 py-3 bg-white/5 text-[10px] text-gray-500 font-bold text-center">
                Match Starts: {new Date(match.startTime).toLocaleString()}
            </div>
        </motion.div>
    );
};

export default MatchCard;

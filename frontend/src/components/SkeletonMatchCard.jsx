import React from 'react';

const SkeletonMatchCard = () => {
    return (
        <div className="glass-card overflow-hidden animate-pulse">
            <div className="p-4 bg-white/5 flex justify-between">
                <div className="w-24 h-3 bg-white/10 rounded"></div>
                <div className="w-12 h-3 bg-white/10 rounded"></div>
            </div>

            <div className="p-6">
                <div className="flex justify-between items-center gap-4">
                    <div className="flex flex-col items-center gap-2 flex-1">
                        <div className="w-12 h-12 rounded-full bg-white/10"></div>
                        <div className="w-16 h-4 bg-white/10 rounded"></div>
                    </div>
                    <div className="w-8 h-4 bg-white/10 rounded"></div>
                    <div className="flex flex-col items-center gap-2 flex-1">
                        <div className="w-12 h-12 rounded-full bg-white/10"></div>
                        <div className="w-16 h-4 bg-white/10 rounded"></div>
                    </div>
                </div>

                <div className="mt-6 flex gap-3">
                    <div className="flex-1 h-16 bg-white/5 rounded-xl border border-white/5"></div>
                    <div className="flex-1 h-16 bg-white/5 rounded-xl border border-white/5"></div>
                </div>

                <div className="mt-3 h-14 bg-white/5 rounded-xl border border-white/5"></div>
            </div>
        </div>
    );
};

export default SkeletonMatchCard;

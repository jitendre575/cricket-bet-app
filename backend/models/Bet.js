const mongoose = require('mongoose');

const betSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    matchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true },
    teamSelected: { type: String, required: true }, // Team Name or "SixIn4Overs"
    amount: { type: Number, required: true },
    oddsAtTime: { type: Number, required: true },
    potentialReturn: { type: Number, required: true },
    type: { type: String, enum: ['winner', 'special_4over'], default: 'winner' },
    status: { type: String, enum: ['pending', 'win', 'loss', 'cancelled'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Bet', betSchema);

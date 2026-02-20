const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
    matchId: { type: String, required: true, unique: true }, // External API ID
    series: { type: String },
    name: { type: String, required: true },
    status: { type: String, default: 'upcoming' }, // upcoming, live, completed
    team1: {
        name: { type: String, required: true },
        img: { type: String },
        odds: { type: Number, default: 1.9 }
    },
    team2: {
        name: { type: String, required: true },
        img: { type: String },
        odds: { type: Number, default: 1.9 }
    },
    startTime: { type: Date, required: true },
    isBettingEnabled: { type: Boolean, default: true },
    result: { type: String }, // winner team name
    score: { type: String },
    hasProcessedSpecial: { type: Boolean, default: false } // For 4-over six feature
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);

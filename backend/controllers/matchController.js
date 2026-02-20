const { db } = require('../config/firebase');
const axios = require('axios');

exports.getMatches = async (req, res) => {
    try {
        if (!db) {
            return res.status(500).json({ message: 'Firebase not initialized. Check your .env file.' });
        }
        const matchesRef = db.collection('matches');
        const snapshot = await matchesRef.orderBy('startTime', 'asc').get();
        const matches = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
        res.json(matches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMatchById = async (req, res) => {
    try {
        const matchDoc = await db.collection('matches').doc(req.params.id).get();
        if (matchDoc.exists) {
            res.json({ _id: matchDoc.id, ...matchDoc.data() });
        } else {
            res.status(404).json({ message: 'Match not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.syncMatches = async (req, res) => {
    try {
        const mockMatches = [
            {
                matchId: 'mock-1',
                series: 'IPL 2026',
                name: 'Mumbai Indians vs Chennai Super Kings',
                status: 'upcoming',
                team1: { name: 'MI', img: 'https://placehold.co/100x100?text=MI', odds: 1.85 },
                team2: { name: 'CSK', img: 'https://placehold.co/100x100?text=CSK', odds: 1.95 },
                startTime: new Date(Date.now() + 86400000),
                isBettingEnabled: true
            },
            {
                matchId: 'mock-2',
                series: 'T20 World Cup',
                name: 'India vs Pakistan',
                status: 'live',
                team1: { name: 'IND', img: 'https://placehold.co/100x100?text=IND', odds: 1.70 },
                team2: { name: 'PAK', img: 'https://placehold.co/100x100?text=PAK', odds: 2.15 },
                startTime: new Date(),
                score: 'IND 150/2 (15.2)',
                isBettingEnabled: true
            }
        ];

        const matchesRef = db.collection('matches');
        for (const m of mockMatches) {
            const snapshot = await matchesRef.where('matchId', '==', m.matchId).get();
            if (snapshot.empty) {
                await matchesRef.add(m);
            } else {
                await snapshot.docs[0].ref.update(m);
            }
        }

        const finalSnapshot = await matchesRef.get();
        res.json({ message: 'Matches synced successfully', count: finalSnapshot.size });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

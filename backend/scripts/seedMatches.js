const { db, admin } = require('../config/firebase');

const mockMatches = [
    {
        matchId: 'mock-1',
        series: 'IPL 2026',
        name: 'Mumbai Indians vs Chennai Super Kings',
        status: 'upcoming',
        team1: { name: 'MI', img: 'https://placehold.co/100x100?text=MI', odds: 1.85 },
        team2: { name: 'CSK', img: 'https://placehold.co/100x100?text=CSK', odds: 1.95 },
        startTime: new Date(Date.now() + 86400000),
        isBettingEnabled: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        matchId: 'mock-2',
        series: 'IND vs PAK T20',
        name: 'India vs Pakistan',
        status: 'live',
        team1: { name: 'IND', img: 'https://placehold.co/100x100?text=IND', odds: 1.70 },
        team2: { name: 'PAK', img: 'https://placehold.co/100x100?text=PAK', odds: 2.15 },
        startTime: new Date(),
        score: 'IND 185/4 (18.4)',
        isBettingEnabled: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    },
    {
        matchId: 'mock-3',
        series: 'BBL 2026',
        name: 'Sydney Sixers vs Perth Scorchers',
        status: 'upcoming',
        team1: { name: 'SYD', img: 'https://placehold.co/100x100?text=SYD', odds: 2.05 },
        team2: { name: 'PER', img: 'https://placehold.co/100x100?text=PER', odds: 1.80 },
        startTime: new Date(Date.now() + 172800000),
        isBettingEnabled: true,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
    }
];

const seedMatches = async () => {
    try {
        const matchesRef = db.collection('matches');

        for (const m of mockMatches) {
            const snapshot = await matchesRef.where('matchId', '==', m.matchId).get();
            if (snapshot.empty) {
                await matchesRef.add(m);
            } else {
                await snapshot.docs[0].ref.update(m);
            }
        }

        console.log('Matches seeded in Firebase');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding matches:', error);
        process.exit(1);
    }
};

seedMatches();

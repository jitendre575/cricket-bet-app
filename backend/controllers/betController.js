const { db, admin } = require('../config/firebase');

exports.placeBet = async (req, res) => {
    const { matchId, teamSelected, amount, type } = req.body;
    try {
        if (!db) {
            return res.status(500).json({ message: 'Firebase not initialized. Check your .env file.' });
        }
        const result = await db.runTransaction(async (t) => {
            const matchRef = db.collection('matches').doc(matchId);
            const userRef = db.collection('users').doc(req.user._id);

            const [matchDoc, userDoc] = await Promise.all([
                t.get(matchRef),
                t.get(userRef)
            ]);

            if (!matchDoc.exists) throw new Error('Match not found');
            const match = matchDoc.data();

            if (!match.isBettingEnabled) throw new Error('Betting is closed for this match');
            if (match.status === 'completed') throw new Error('Match already completed');

            if (!userDoc.exists) throw new Error('User not found');
            const user = userDoc.data();

            if (user.walletBalance < amount) throw new Error('Insufficient wallet balance');

            const odds = teamSelected === match.team1.name ? match.team1.odds : match.team2.odds;
            const potentialReturn = type === 'special_4over' ? amount * 2 : amount * odds;

            const betRef = db.collection('bets').doc();
            const betData = {
                userId: req.user._id,
                matchId,
                teamSelected,
                amount: Number(amount),
                oddsAtTime: odds,
                potentialReturn,
                type: type || 'winner',
                status: 'pending',
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            };

            t.set(betRef, betData);
            t.update(userRef, {
                walletBalance: user.walletBalance - Number(amount),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            const transRef = db.collection('transactions').doc();
            t.set(transRef, {
                userId: req.user._id,
                type: 'bet_place',
                amount: Number(amount),
                reference: betRef.id,
                description: `Bet placed on ${teamSelected} for ${match.name}`,
                status: 'completed',
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });

            return { _id: betRef.id, ...betData };
        });

        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getMyBets = async (req, res) => {
    try {
        if (!db) {
            return res.status(500).json({ message: 'Firebase not initialized. Check your .env file.' });
        }
        const betsRef = db.collection('bets');
        const snapshot = await betsRef
            .where('userId', '==', req.user._id)
            .orderBy('createdAt', 'desc')
            .get();

        const bets = await Promise.all(snapshot.docs.map(async (doc) => {
            const bet = doc.data();
            const matchDoc = await db.collection('matches').doc(bet.matchId).get();
            return {
                _id: doc.id,
                ...bet,
                matchId: matchDoc.exists ? { _id: matchDoc.id, ...matchDoc.data() } : null
            };
        }));

        res.json(bets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

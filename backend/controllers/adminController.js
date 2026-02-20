const { db, admin } = require('../config/firebase');

exports.getAllUsers = async (req, res) => {
    try {
        if (!db) {
            return res.status(500).json({ message: 'Firebase not initialized. Check your .env file.' });
        }
        const snapshot = await db.collection('users').orderBy('createdAt', 'desc').get();
        const users = snapshot.docs.map(doc => {
            const data = doc.data();
            delete data.password;
            return { _id: doc.id, ...data };
        });

        const usersWithStats = await Promise.all(users.map(async (user) => {
            const betsSnapshot = await db.collection('bets').where('userId', '==', user._id).get();
            const bets = betsSnapshot.docs.map(d => d.data());
            const totalBets = bets.length;
            const betTeams = [...new Set(bets.map(b => b.teamSelected))];

            return {
                ...user,
                totalBets,
                betTeams,
                lastLoginAt: user.updatedAt
            };
        }));

        res.json(usersWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateUserStatus = async (req, res) => {
    const { status } = req.body;
    try {
        await db.collection('users').doc(req.params.id).update({
            status,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        res.json({ message: `User ${status}` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        await db.collection('users').doc(req.params.id).delete();
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.adjustWallet = async (req, res) => {
    const { amount, action } = req.body;
    try {
        const userRef = db.collection('users').doc(req.params.id);

        await db.runTransaction(async (t) => {
            const userDoc = await t.get(userRef);
            if (!userDoc.exists) throw new Error('User not found');
            const userData = userDoc.data();

            const adjustment = action === 'add' ? Number(amount) : -Number(amount);
            const newBalance = userData.walletBalance + adjustment;

            const transRef = db.collection('transactions').doc();
            t.set(transRef, {
                userId: req.params.id,
                type: adjustment > 0 ? 'deposit' : 'withdraw',
                amount: Math.abs(adjustment),
                status: 'completed',
                description: `Admin adjustment: ${adjustment > 0 ? 'Credit' : 'Debit'}`,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });

            t.update(userRef, {
                walletBalance: newBalance,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        });

        res.json({ message: 'Wallet updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllBets = async (req, res) => {
    try {
        const snapshot = await db.collection('bets').orderBy('createdAt', 'desc').get();
        const bets = await Promise.all(snapshot.docs.map(async (doc) => {
            const data = doc.data();
            const [userDoc, matchDoc] = await Promise.all([
                db.collection('users').doc(data.userId).get(),
                db.collection('matches').doc(data.matchId).get()
            ]);
            return {
                _id: doc.id,
                ...data,
                userId: userDoc.exists ? { name: userDoc.data().name, email: userDoc.data().email } : null,
                matchId: matchDoc.exists ? { name: matchDoc.data().name, series: matchDoc.data().series } : null
            };
        }));
        res.json(bets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateMatch = async (req, res) => {
    try {
        await db.collection('matches').doc(req.params.id).update({
            ...req.body,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        const updatedDoc = await db.collection('matches').doc(req.params.id).get();
        res.json({ _id: updatedDoc.id, ...updatedDoc.data() });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getPendingWithdrawals = async (req, res) => {
    try {
        const snapshot = await db.collection('transactions')
            .where('type', '==', 'withdraw')
            .where('status', '==', 'pending')
            .get();

        const withdrawals = await Promise.all(snapshot.docs.map(async (doc) => {
            const data = doc.data();
            const userDoc = await db.collection('users').doc(data.userId).get();
            return {
                _id: doc.id,
                ...data,
                userId: userDoc.exists ? { name: userDoc.data().name, email: userDoc.data().email } : null
            };
        }));
        res.json(withdrawals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.approveWithdrawal = async (req, res) => {
    const { status } = req.body;
    try {
        const transRef = db.collection('transactions').doc(req.params.id);

        await db.runTransaction(async (t) => {
            const transDoc = await t.get(transRef);
            if (!transDoc.exists) throw new Error('Transaction not found');
            const transData = transDoc.data();

            if (status === 'rejected') {
                const userRef = db.collection('users').doc(transData.userId);
                const userDoc = await t.get(userRef);
                if (userDoc.exists) {
                    t.update(userRef, {
                        walletBalance: userDoc.data().walletBalance + transData.amount,
                        updatedAt: admin.firestore.FieldValue.serverTimestamp()
                    });
                }
            }

            t.update(transRef, {
                status: status === 'approved' ? 'completed' : 'rejected',
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        });

        res.json({ message: `Withdrawal ${status}` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.processMatchResult = async (req, res) => {
    const { winnerTeam, specialFeatureWin } = req.body;
    try {
        const matchRef = db.collection('matches').doc(req.params.id);

        await db.runTransaction(async (t) => {
            const matchDoc = await t.get(matchRef);
            if (!matchDoc.exists) throw new Error('Match not found');

            t.update(matchRef, {
                status: 'completed',
                result: winnerTeam,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            // Winner Bets
            const betsSnapshot = await db.collection('bets')
                .where('matchId', '==', req.params.id)
                .where('status', '==', 'pending')
                .get();

            for (const doc of betsSnapshot.docs) {
                const bet = doc.data();
                const betRef = doc.ref;
                const userRef = db.collection('users').doc(bet.userId);

                if (bet.type === 'winner') {
                    if (bet.teamSelected === winnerTeam) {
                        t.update(betRef, { status: 'win' });
                        const userDoc = await t.get(userRef);
                        if (userDoc.exists) {
                            t.update(userRef, { walletBalance: userDoc.data().walletBalance + bet.potentialReturn });
                            t.set(db.collection('transactions').doc(), {
                                userId: bet.userId,
                                type: 'bet_win',
                                amount: bet.potentialReturn,
                                reference: doc.id,
                                description: `Win from bet on ${winnerTeam}`,
                                createdAt: admin.firestore.FieldValue.serverTimestamp()
                            });
                        }
                    } else {
                        t.update(betRef, { status: 'loss' });
                    }
                } else if (bet.type === 'special_4over') {
                    if (specialFeatureWin) {
                        t.update(betRef, { status: 'win' });
                        const userDoc = await t.get(userRef);
                        if (userDoc.exists) {
                            t.update(userRef, { walletBalance: userDoc.data().walletBalance + bet.potentialReturn });
                            t.set(db.collection('transactions').doc(), {
                                userId: bet.userId,
                                type: 'bet_win',
                                amount: bet.potentialReturn,
                                reference: doc.id,
                                description: `Win from Special 4-Over Round`,
                                createdAt: admin.firestore.FieldValue.serverTimestamp()
                            });
                        }
                    } else {
                        t.update(betRef, { status: 'loss' });
                    }
                }
            }
        });

        res.json({ message: 'Match results processed and payouts distributed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAnalytics = async (req, res) => {
    try {
        const [betsSnap, usersSnap, transSnap, winsSnap] = await Promise.all([
            db.collection('bets').count().get(),
            db.collection('users').count().get(),
            db.collection('transactions').where('type', '==', 'deposit').where('status', '==', 'completed').get(),
            db.collection('transactions').where('type', '==', 'bet_win').get()
        ]);

        const totalDeposits = transSnap.docs.reduce((acc, doc) => acc + doc.data().amount, 0);
        const totalWins = winsSnap.docs.reduce((acc, doc) => acc + doc.data().amount, 0);

        res.json({
            totalBets: betsSnap.data().count,
            totalDeposits,
            revenue: totalDeposits - totalWins,
            totalUsers: usersSnap.data().count
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

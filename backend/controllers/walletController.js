const { db, admin } = require('../config/firebase');

exports.deposit = async (req, res) => {
    const { amount, reference } = req.body;
    try {
        if (!db) {
            return res.status(500).json({ message: 'Firebase not initialized. Check your .env file.' });
        }
        const userRef = db.collection('users').doc(req.user._id);

        const result = await db.runTransaction(async (t) => {
            const userDoc = await t.get(userRef);
            if (!userDoc.exists) throw new Error('User not found');
            const user = userDoc.data();

            const newBalance = user.walletBalance + Number(amount);

            const transRef = db.collection('transactions').doc();
            const transactionData = {
                userId: req.user._id,
                type: 'deposit',
                amount: Number(amount),
                reference: reference || 'manual',
                description: 'Funds deposited to wallet',
                status: 'completed',
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            };

            t.set(transRef, transactionData);
            t.update(userRef, {
                walletBalance: newBalance,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            return { newBalance, transaction: { id: transRef.id, ...transactionData } };
        });

        res.json({
            message: 'Deposit successful',
            walletBalance: result.newBalance,
            transaction: result.transaction
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.withdraw = async (req, res) => {
    const { amount } = req.body;
    try {
        const userRef = db.collection('users').doc(req.user._id);

        const result = await db.runTransaction(async (t) => {
            const userDoc = await t.get(userRef);
            if (!userDoc.exists) throw new Error('User not found');
            const user = userDoc.data();

            if (user.walletBalance < amount) throw new Error('Insufficient balance');

            const newBalance = user.walletBalance - Number(amount);

            const transRef = db.collection('transactions').doc();
            const transactionData = {
                userId: req.user._id,
                type: 'withdraw',
                amount: Number(amount),
                status: 'pending',
                description: 'Withdrawal request',
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            };

            t.set(transRef, transactionData);
            t.update(userRef, {
                walletBalance: newBalance,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });

            return { newBalance, transaction: { id: transRef.id, ...transactionData } };
        });

        res.json({
            message: 'Withdrawal request submitted for approval',
            walletBalance: result.newBalance,
            transaction: result.transaction
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getTransactionHistory = async (req, res) => {
    try {
        const snapshot = await db.collection('transactions')
            .where('userId', '==', req.user._id)
            .orderBy('createdAt', 'desc')
            .get();

        const transactions = snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getWalletInfo = async (req, res) => {
    try {
        const userDoc = await db.collection('users').doc(req.user._id).get();
        if (userDoc.exists) {
            res.json({ walletBalance: userDoc.data().walletBalance });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

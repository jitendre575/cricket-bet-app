const { db } = require('../config/firebase');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.registerUser = async (req, res) => {
    const { name, email, password, referralCode } = req.body;
    try {
        if (!db) {
            return res.status(500).json({ message: 'Firebase not initialized. Check your .env file.' });
        }
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();

        if (!snapshot.empty) return res.status(400).json({ message: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUserReferral = Math.random().toString(36).substring(2, 8).toUpperCase();

        const userData = {
            name,
            email,
            password: hashedPassword,
            walletBalance: 0,
            referralCode: newUserReferral,
            referredBy: referralCode || null,
            isAdmin: false,
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const docRef = await usersRef.add(userData);

        res.status(201).json({
            _id: docRef.id,
            name: userData.name,
            email: userData.email,
            walletBalance: userData.walletBalance,
            isAdmin: userData.isAdmin,
            token: generateToken(docRef.id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();

        if (snapshot.empty) return res.status(401).json({ message: 'Invalid email or password' });

        const userDoc = snapshot.docs[0];
        const user = userDoc.data();

        if (user.status === 'blocked') return res.status(403).json({ message: 'Account is blocked' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            res.json({
                _id: userDoc.id,
                name: user.name,
                email: user.email,
                walletBalance: user.walletBalance,
                isAdmin: user.isAdmin,
                token: generateToken(userDoc.id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

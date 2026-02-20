const { db, admin } = require('../config/firebase');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        const adminEmail = 'admin@cricwin.com';
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', adminEmail).get();

        if (!snapshot.empty) {
            console.log('Admin already exists');
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('adminpassword123', 10);
        const adminData = {
            name: 'CricWin Admin',
            email: adminEmail,
            password: hashedPassword,
            isAdmin: true,
            walletBalance: 1000000,
            referralCode: 'ADMIN_GOLD',
            status: 'active',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        await usersRef.add(adminData);
        console.log('Admin user created in Firebase');
        console.log('Email: admin@cricwin.com');
        console.log('Password: adminpassword123');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();

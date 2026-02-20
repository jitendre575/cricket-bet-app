const admin = require('firebase-admin');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

let db;
let auth;

try {
    let serviceAccount;

    // Priority 1: Check if FIREBASE_SERVICE_ACCOUNT is set in .env and NOT a placeholder
    if (process.env.FIREBASE_SERVICE_ACCOUNT && !process.env.FIREBASE_SERVICE_ACCOUNT.includes('...')) {
        serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    }
    // Priority 2: Check for serviceAccountKey.json file in the root
    else if (fs.existsSync(path.join(__dirname, '../serviceAccountKey.json'))) {
        serviceAccount = require('../serviceAccountKey.json');
        console.log('ℹ️ Using Firebase credentials from serviceAccountKey.json');
    }

    if (!serviceAccount) {
        throw new Error('No valid Firebase credentials found in .env or serviceAccountKey.json');
    }

    // Initialize Firebase if not already initialized
    if (admin.apps.length === 0) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    }

    db = admin.firestore();
    auth = admin.auth();
    console.log('✅ Firebase Admin Initialized Successfully');
} catch (error) {
    console.error('❌ Firebase Initialization Error:', error.message);
    db = null;
    auth = null;
}

module.exports = { db, auth, admin };
//dfdsgdfhdfhfgjhfg


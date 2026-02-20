const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
require('./config/firebase');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: ['https://cricket-bet-apps.vercel.app', 'http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

// Routes placeholder
app.get('/', (req, res) => {
    res.send('Cricket betting API is running...');
});

// Import Routes
const authRoutes = require('./routes/auth');
const matchRoutes = require('./routes/matches');
const betRoutes = require('./routes/bets');
const adminRoutes = require('./routes/admin');
const walletRoutes = require('./routes/wallet');

app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/bets', betRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wallet', walletRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

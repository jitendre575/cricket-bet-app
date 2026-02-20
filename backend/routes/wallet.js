const express = require('express');
const router = express.Router();
const { deposit, withdraw, getTransactionHistory, getWalletInfo } = require('../controllers/walletController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getWalletInfo);
router.post('/deposit', protect, deposit);
router.post('/withdraw', protect, withdraw);
router.get('/transactions', protect, getTransactionHistory);

module.exports = router;

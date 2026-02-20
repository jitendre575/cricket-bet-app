const express = require('express');
const router = express.Router();
const {
    getAllUsers,
    updateUserStatus,
    deleteUser,
    adjustWallet,
    getAllBets,
    updateMatch,
    getPendingWithdrawals,
    approveWithdrawal,
    processMatchResult,
    getAnalytics
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/users', protect, admin, getAllUsers);
router.put('/users/:id/status', protect, admin, updateUserStatus);
router.delete('/users/:id', protect, admin, deleteUser);
router.post('/users/:id/wallet', protect, admin, adjustWallet);
router.get('/bets', protect, admin, getAllBets);
router.put('/matches/:id', protect, admin, updateMatch);
router.get('/withdrawals', protect, admin, getPendingWithdrawals);
router.post('/withdrawals/:id/approve', protect, admin, approveWithdrawal);
router.post('/matches/:id/process', protect, admin, processMatchResult);
router.get('/analytics', protect, admin, getAnalytics);

module.exports = router;

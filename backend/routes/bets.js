const express = require('express');
const router = express.Router();
const { placeBet, getMyBets } = require('../controllers/betController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, placeBet);
router.get('/my-bets', protect, getMyBets);

module.exports = router;

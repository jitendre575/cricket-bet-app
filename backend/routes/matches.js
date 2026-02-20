const express = require('express');
const router = express.Router();
const { getMatches, getMatchById, syncMatches } = require('../controllers/matchController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getMatches);
router.get('/:id', getMatchById);
router.post('/sync', protect, admin, syncMatches);

module.exports = router;

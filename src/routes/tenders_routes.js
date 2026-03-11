const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

const { getRelevantTenders, getTenderDetails, getTendersByWords, searchTenders } = require('../controllers/tenders_controller');

router.get('/search', authenticate, searchTenders);
router.get('/',        authenticate, getRelevantTenders);
router.get('/words',   authenticate, getTendersByWords);   // ← nuevo
router.get('/:id',     authenticate, getTenderDetails);

module.exports = router;
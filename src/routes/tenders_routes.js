const express = require('express');
const router = express.Router();
const { getRelevantTenders, getTenderDetails } = require('../controllers/tenders_controller');
const { authenticate } = require('../middleware/auth');

// Ambas protegidas
router.get('/', authenticate, getRelevantTenders);       // GET /tenders?status=Publicado
router.get('/:id', authenticate, getTenderDetails);      // GET /tenders/42

module.exports = router;
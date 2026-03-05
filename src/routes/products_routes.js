const express = require('express');
const router = express.Router();
const { searchProducts } = require('../controllers/products_controller');
const { authenticate } = require('../middleware/auth');

// Protegida — solo clientes autenticados buscan en el catálogo
router.get('/search', authenticate, searchProducts);

module.exports = router;
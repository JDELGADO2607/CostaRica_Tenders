const express = require('express');
const router = express.Router();
const { register, login, logout, registerProduct, deleteProduct, getProducts } = require('../controllers/empresa_controller');
const { authenticate } = require('../middleware/auth');

// Públicas
router.post('/register', register);
router.post('/login', login);

// Protegidas
router.post('/logout', authenticate, logout);
router.post('/products', authenticate, registerProduct);
router.delete('/products/:prodId', authenticate, deleteProduct);
router.get('/products', authenticate, getProducts);

module.exports = router;
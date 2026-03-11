const express = require('express');
const router = express.Router();
const { register, login, logout, registerProduct, deleteProduct, getProducts, registerWord, deleteWord, getWords } = require('../controllers/empresa_controller');
const { authenticate } = require('../middleware/auth');

// Públicas
router.post('/register', register);
router.post('/login', login);

// Protegidas - productos
router.post('/logout', authenticate, logout);
router.post('/products', authenticate, registerProduct);
router.delete('/products/:prodId', authenticate, deleteProduct);
router.get('/products', authenticate, getProducts);

// Protegidas — palabras
router.post('/words',               authenticate, registerWord);
router.delete('/words/:wordId',     authenticate, deleteWord);
router.get('/words',                authenticate, getWords);

module.exports = router;
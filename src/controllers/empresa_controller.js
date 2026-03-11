const empresaService = require('../services/empresa_service');

const register = async (req, res) => {
    try {
        const { name, mail, password } = req.body;
        const result = await empresaService.register(name, mail, password);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { mail, password } = req.body;
        const result = await empresaService.login(mail, password);
        res.status(200).json(result);
    } catch (error) {
        res.status(401).json({ error: error.message });
    }
};

const logout = async (req, res) => {
    try {
        const token = req.headers['authorization'].split(' ')[1];
        const result = await empresaService.logout(token);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const registerProduct = async (req, res) => {
    try {
        const { prodId } = req.body;
        const empId = req.user.id; // viene del middleware JWT
        const result = await empresaService.registerProduct(prodId, empId);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { prodId } = req.params;
        const empId = req.user.id;
        const result = await empresaService.deleteProduct(prodId, empId);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const getProducts = async (req, res) => {
    try {
        const empId = req.user.id;
        const result = await empresaService.getProductsByClientId(empId);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const registerWord = async (req, res) => {
    try {
        const { palabra } = req.body;
        const empId = req.user.id;
        const result = await empresaService.registerWord(palabra, empId);
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteWord = async (req, res) => {
    try {
        const { wordId } = req.params;
        const empId = req.user.id;
        const result = await empresaService.deleteWord(wordId, empId);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const getWords = async (req, res) => {
    try {
        const empId = req.user.id;
        const result = await empresaService.getWords(empId);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { 
    register, login, logout, 
    registerProduct, deleteProduct, getProducts,
    registerWord, deleteWord, getWords        // ← nuevas
};
const productsService = require('../services/products_service');

const searchProducts = async (req, res) => {
    try {
        const { query } = req.query; // GET /products/search?query=papel
        if (!query) return res.status(400).json({ error: 'Query requerido' });
        const result = await productsService.searchProducts(query);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { searchProducts };
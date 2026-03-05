const tendersService = require('../services/tenders_service');

const getRelevantTenders = async (req, res) => {
    try {
        const empId = req.user.id;
        const { status } = req.query; // GET /tenders?status=Publicado
        const result = await tendersService.getRelevantTendersByClientId(empId, status || null);
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const getTenderDetails = async (req, res) => {
    try {
        const { id } = req.params; // GET /tenders/:id
        const result = await tendersService.getTenderDetailsById(id);
        res.status(200).json(result);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

module.exports = { getRelevantTenders, getTenderDetails };
// middleware/auth.js
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const authenticate = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) return res.status(401).json({ error: 'Token requerido' });

    try {
        // 1. Verificar firma y expiración
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 2. Verificar que no esté en blacklist
        const [rows] = await pool.query(
            'SELECT IDTOKEN FROM TOKEN_BLACKLIST WHERE TOKEN = ?',
            [token]
        );
        if (rows.length > 0) return res.status(401).json({ error: 'Token inválido' });

        req.user = decoded; // { id, mail }
        next();

    } catch (error) {
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
};

module.exports = { authenticate };

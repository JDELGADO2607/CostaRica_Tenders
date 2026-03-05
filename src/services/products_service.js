const pool = require('../config/database');

const searchProducts = async (query) => {
    const [rows] = await pool.query(`
        SELECT IDPROD, CODPROD, NAMEPROD
        FROM PRODUCTOS
        WHERE NAMEPROD LIKE ? OR CODPROD LIKE ?
        ORDER BY NAMEPROD ASC
        LIMIT 20
    `, [`%${query}%`, `%${query}%`]);
    return rows;
};

module.exports = { searchProducts };
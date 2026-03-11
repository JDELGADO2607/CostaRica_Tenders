const pool = require('../config/database');

const getRelevantTendersByClientId = async (clientId, status = null) => {
    try {
        const [products] = await pool.query(
            'SELECT IDPRODFL FROM PRODUCTOS_EMPRESA WHERE IDEMPFK = ?',
            [clientId]
        );

        // Sin productos → devuelve todas las licitaciones activas
        if (products.length === 0) {
            const statusClause = status ? 'WHERE STATUSOF LIKE ?' : '';
            const statusParams = status ? [`%${status}%`] : [];
        const [tenders] = await pool.query(
        `SELECT l.IDLIC, l.IDOF, l.APTIMEOF, l.ENDTIMEOF, l.STATUSOF, l.DESCOF, l.ESTMONTOOF, e.NOMBREENT
         FROM LICITACIONES l JOIN EMPRESA e ON l.IDENTFK = e.IDENTIDFK
         ${statusClause}
         ORDER BY ENDTIMEOF DESC`,
         statusParams ? [statusParams] : []
        );
        return tenders;
        }

        const prodIds = products.map(p => p.IDPRODFL);
        const placeholders = prodIds.map(() => '?').join(', ');

        const statusClause = status ? 'AND l.STATUSOF LIKE ?' : '';
        const statusParams = status ? `%${status}%` : null;

        const [tenders] = await pool.query(
            `SELECT l.IDLIC, l.IDOF, l.APTIMEOF, l.ENDTIMEOF, l.STATUSOF, l.DESCOF
             FROM LICITACIONES l
             WHERE NOT EXISTS (
                    SELECT 1 FROM PRODUCTOS_SOLICITADOS ps
                    WHERE ps.IDLICFK = l.IDLIC
                    AND ps.IDPRODFL NOT IN (${placeholders})
                )
                AND EXISTS (
                    SELECT 1 FROM PRODUCTOS_SOLICITADOS ps
                    WHERE ps.IDLICFK = l.IDLIC
                )
                ${statusClause}
             ORDER BY l.ENDTIMEOF DESC`,
            [...prodIds, ...(statusParams ? [statusParams] : [])]
        );

        return tenders;

    } catch (error) {
        throw new Error('Error al obtener licitaciones: ' + error.message);
    }
};

const getTenderDetailsById = async (tenderId) => {
    try {
        const [tender] = await pool.query(
            `SELECT IDOF, APTIMEOF, ENDTIMEOF, STATUSOF, DESCOF, 
             CAST(ESTMONTOOF AS CHAR) AS ESTMONTOOF, PLAZOOF 
             FROM LICITACIONES WHERE IDLIC = ?`,
            [tenderId]
        );

        if (tender.length === 0) throw new Error('Licitación no encontrada');

        const [products] = await pool.query(
            `SELECT p.IDPROD, p.CODPROD, p.NAMEPROD, ps.CANTIDADSOL, 
             CAST(ps.PRECIOUNI AS CHAR) AS PRECIOUNI
             FROM PRODUCTOS_SOLICITADOS ps
             JOIN PRODUCTOS p ON ps.IDPRODFL = p.IDPROD
             WHERE ps.IDLICFK = ?`,
            [tenderId]
        );

        return { tender: tender[0], products };

    } catch (error) {
        throw new Error('Error al obtener detalles de la licitación: ' + error.message);
    }
};
        
const getTendersByWords = async (clientId, status = null) => {
    try {
        const statusClause = status ? "AND l.STATUSOF LIKE ?" : "";
        const params = status
            ? [clientId, `%${status}%`]
            : [clientId];

        const [tenders] = await pool.query(
            `SELECT l.IDLIC, l.IDOF, l.APTIMEOF, l.ENDTIMEOF, l.STATUSOF, l.DESCOF
             FROM LICITACIONES l
             JOIN LICITACIONES_EMPRESA le ON le.IDLICFK = l.IDLIC
             WHERE le.IDEMPFK = ?
             AND le.MATCH_TYPE = 'PALABRA'
             ${statusClause}
             ORDER BY l.ENDTIMEOF DESC`,
            params
        );

        return tenders;

    } catch (error) {
        throw new Error('Error al obtener licitaciones por palabras: ' + error.message);
    }
};

const searchTenders = async (clientId, { keyword, institution, tenderId, productName } = {}) => {
    try {
        const conditions = ['le.IDEMPFK = ?'];
        const params = [clientId];

        if (tenderId) {
            conditions.push('l.IDOF LIKE ?');
            params.push(`%${tenderId}%`);
        }
        if (productName) {
            conditions.push('l.DESCOF LIKE ?');
            params.push(`%${productName}%`);
        }
        if (keyword) {
            conditions.push('l.DESCOF LIKE ?');
            params.push(`%${keyword}%`);
        }
        if (institution) {
            conditions.push('e.NOMBREENT LIKE ?');
            params.push(`%${institution}%`);
        }

        const whereClause = conditions.join(' AND ');

        const [tenders] = await pool.query(
            `SELECT l.IDLIC, l.IDOF, l.APTIMEOF, l.ENDTIMEOF, l.STATUSOF,
                    l.DESCOF, l.ESTMONTOOF, e.NOMBREENT, le.MATCH_TYPE
             FROM LICITACIONES l
             JOIN LICITACIONES_EMPRESA le ON le.IDLICFK = l.IDLIC
             JOIN entidades e ON e.IDENTIDFK = l.IDENTFK
             WHERE ${whereClause}
             ORDER BY l.ENDTIMEOF DESC`,
            params
        );

        return tenders;

    } catch (error) {
        throw new Error('Error al buscar licitaciones: ' + error.message);
    }
};



module.exports = {
    getRelevantTendersByClientId,
    getTenderDetailsById,
    getTendersByWords,
    searchTenders
};

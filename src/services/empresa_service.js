const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (name, mail, password) => {
    try {
        const [existing] = await pool.query('SELECT * FROM EMPRESA WHERE CORREOEMPRESA = ?', [mail]);
        if (existing.length > 0) throw new Error('El correo ya está registrado');

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await pool.query(
            'INSERT INTO EMPRESA (NOMBREEMPRESA, CORREOEMPRESA, PASSWORD) VALUES (?, ?, ?)',
            [name, mail, hashedPassword]
        );
        return { id: result.insertId, name, mail };

    } catch (error) {
        throw new Error('Error al registrar la empresa: ' + error.message);
    }
};

const registerProduct = async (prodId, empId) => {

    // Verificar que el producto existe
    const [prod] = await pool.query(
        'SELECT IDPROD FROM PRODUCTOS WHERE IDPROD = ?',
        [prodId]
    );
    if (prod.length === 0) throw new Error('Producto no encontrado');

    // Verificar duplicado
    const [existing] = await pool.query(
        'SELECT IDPRODUCTO_EMP FROM PRODUCTOS_EMPRESA WHERE IDPRODFL = ? AND IDEMPFK = ?',
        [prodId, empId]
    );
    if (existing.length > 0) throw new Error('El producto ya está registrado para esta empresa');

    // Insertar
    const [result] = await pool.query(
        'INSERT INTO PRODUCTOS_EMPRESA (IDPRODFL, IDEMPFK) VALUES (?, ?)',
        [prodId, empId]
    );

    return { id: result.insertId, prodId, empId };
};

const deleteProduct = async (prodId, empId) => {

      try {
        
        const [product] = await pool.query(
            'SELECT IDPRODUCTO_EMP FROM PRODUCTOS_EMPRESA WHERE IDPRODFL = ? AND IDEMPFK = ?',
            [prodId, empId]
        );

        if (product.length === 0) throw new Error('El producto no está registrado para esta empresa');

        await pool.query(
            'DELETE FROM PRODUCTOS_EMPRESA WHERE IDPRODFL = ? AND IDEMPFK = ?',
            [prodId, empId]
        );

        return { deleted: true };

    } catch (error) {
        throw new Error('Error al eliminar el producto: ' + error.message);
    }
};

const getProductsByClientId = async (clientId) => {
    try {
        const [rows] = await pool.query(
            `SELECT p.IDPROD, p.CODPROD, p.NAMEPROD
             FROM PRODUCTOS_EMPRESA pe
             JOIN PRODUCTOS p ON pe.IDPRODFL = p.IDPROD
             WHERE pe.IDEMPFK = ?
             ORDER BY p.NAMEPROD ASC`,
            [clientId]
        );
        return rows;

    } catch (error) {
        throw new Error('Error al obtener productos: ' + error.message);
    }
};

const login = async (mail, password) => {
    try {
        const [rows] = await pool.query(
            'SELECT IDEMPRESA, NOMBREEMPRESA, CORREOEMPRESA, PASSWORD FROM EMPRESA WHERE CORREOEMPRESA = ?',
            [mail]
        );

        if (rows.length === 0) throw new Error('Credenciales inválidas');

        const empresa = rows[0];
        const validPassword = await bcrypt.compare(password, empresa.PASSWORD);
        if (!validPassword) throw new Error('Credenciales inválidas');

        const token = jwt.sign(
            { id: empresa.IDEMPRESA, mail: empresa.CORREOEMPRESA },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return {
            token,
            empresa: {
                id: empresa.IDEMPRESA,
                name: empresa.NOMBREEMPRESA,
                mail: empresa.CORREOEMPRESA
            }
        };

    } catch (error) {
        throw new Error(error.message);
    }
};

const logout = async (token) => {
    try {
        // Decodificar para obtener la fecha de expiración
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const expiresAt = new Date(decoded.exp * 1000); // exp viene en segundos

        await pool.query(
            'INSERT INTO TOKEN_BLACKLIST (TOKEN, EXPIRESAT) VALUES (?, ?)',
            [token, expiresAt]
        );

        return { message: 'Sesión cerrada correctamente' };

    } catch (error) {
        throw new Error('Error al cerrar sesión: ' + error.message);
    }
};

module.exports = {
    register,
    registerProduct,
    deleteProduct,
    getProductsByClientId,
    login,
    logout
};



const cron = require('node-cron');
const pool = require('../config/database');

const initCronJobs = () => {
    // Limpia tokens expirados cada 24 horas
    cron.schedule('0 0 * * *', async () => {
        console.log('[CRON] Limpiando tokens expirados...');
        try {
            const [result] = await pool.query(
                'DELETE FROM TOKEN_BLACKLIST WHERE FECHA_EXPIRACION < NOW()'
            );
            console.log(`[CRON] ${result.affectedRows} tokens eliminados`);
        } catch (error) {
            console.error('[CRON] Error limpiando tokens:', error.message);
        }
    });

    console.log('[CRON] Jobs registrados correctamente');
};

module.exports = { initCronJobs };

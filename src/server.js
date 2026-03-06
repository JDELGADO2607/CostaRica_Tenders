require('dotenv').config();
const cors = require('cors');

console.log('DB_USER:', process.env.DB_USER);   // debe mostrar 'root'
console.log('DB_HOST:', process.env.DB_HOST);
const express = require('express');
const app = express();
const { initCronJobs } = require('./services/cron_service');

const empresaRoutes  = require('./routes/empresa_routes');
const productsRoutes = require('./routes/products_routes');
const tendersRoutes  = require('./routes/tenders_routes');

app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' })); // Ajusta el origen según tu frontend

// Rutas
app.use('/api/empresa',  empresaRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/tenders',  tendersRoutes);

// Servidor + Cron
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
    initCronJobs();
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en DB ${process.env.DB_NAME}`);
    initCronJobs();
}
);
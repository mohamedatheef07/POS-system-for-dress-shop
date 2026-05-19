const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const db = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

// 1. Load Configurations
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 2. Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Static uploads path
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 4. Initialize Database (Dual MySQL / JSON File Mode)
db.initDB().then(() => {
  // 5. Setup Routes
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/products', require('./routes/productRoutes'));
  app.use('/api/customers', require('./routes/customerRoutes'));
  app.use('/api/sales', require('./routes/saleRoutes'));
  app.use('/api/reports', require('./routes/reportRoutes'));
  app.use('/api/users', require('./routes/userRoutes'));
  app.use('/api/settings', require('./routes/settingsRoutes'));

  // 6. Base endpoint
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'NEW MALLIKAS POS Server API is active',
      db_mode: db.isMySQL() ? 'MySQL Production' : 'JSON Files Fallback Local DB'
    });
  });

  // 7. Fallback Error Handler
  app.use(errorHandler);

  // 8. Start Server
  app.listen(PORT, () => {
    console.log('\x1b[35m%s\x1b[0m', `[SERVER] POS Backend Server running on http://localhost:${PORT}`);
    console.log('\x1b[32m%s\x1b[0m', `[SERVER] API environment: ${process.env.NODE_ENV || 'development'}`);
  });
}).catch(err => {
  console.error('[SERVER ERROR] Failed to start backend database pool:', err);
  process.exit(1);
});

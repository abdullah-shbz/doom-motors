require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const branchRoutes = require('./routes/branchRoutes');
const contactRoutes = require('./routes/contactRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

const app = express();

// Connect MongoDB
connectDB();

// Trust Railway / reverse proxy headers
app.set('trust proxy', 1);

// Security & logging
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// CORS (supports multiple comma-separated origins + localhost)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      // Allow Vercel preview deployments if wildcard pattern is needed
      if (origin.endsWith('.vercel.app') || origin.endsWith('.netlify.app')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting on auth & public endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Serve locally generated fallback invoices if Cloudinary isn't configured yet
app.use('/invoices', express.static((process.env.VERCEL ? '/tmp/invoices' : path.join(__dirname, '../uploads/invoices'))));

// Health check (verifies MongoDB + seeded catalog counts locally and on Railway)
const mongoose = require('mongoose');
const ProductModel = require('./models/Product');
const BranchModel = require('./models/Branch');

app.get('/api/health', async (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  let productsCount = 0;
  let branchesCount = 0;
  if (dbConnected) {
    try {
      [productsCount, branchesCount] = await Promise.all([
        ProductModel.countDocuments(),
        BranchModel.countDocuments(),
      ]);
    } catch (_) {}
  }
  res.json({
    status: dbConnected ? 'ok' : 'degraded',
    service: 'SehgalMotors.PK API',
    dbConnected,
    productsCount,
    branchesCount,
    hint: productsCount === 0 ? 'Run "npm run seed" inside server/ to populate the 24-product catalog.' : undefined,
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB connects before handling serverless requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/webhooks/n8n', webhookRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('API Error:', err.message);
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;
mongoose.connection.once('open', async () => {
  try {
    const count = await ProductModel.countDocuments();
    if (count === 0) {
      console.warn('\n[WARNING] MongoDB is connected, but the Product catalog is EMPTY (0 products).');
      console.warn('          Run "npm run seed" inside the server/ folder to load all 24 products & 16 branches.\n');
    } else {
      console.log(`Catalog ready: ${count} products loaded.`);
    }
  } catch (_) {}
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SehgalMotors.PK API running on port ${PORT}`);
  });
}

module.exports = app;


require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const helmet       = require('helmet');
const morgan       = require('morgan');
const compression  = require('compression');
const path         = require('path');
const fs           = require('fs');
const jwt          = require('jsonwebtoken');

const { connectDB, isDBConnected } = require('./config/db');
const analyzeRouter          = require('./routes/analyze');
const analyzeBarcodeRouter   = require('./routes/analyzeBarcode');
const authRouter             = require('./routes/auth');
const googleAuthRouter       = require('./routes/googleAuth');
const scansRouter            = require('./routes/scans');
const ingredientsRouter      = require('./routes/ingredients');
const productsRouter         = require('./routes/products');
const userRouter             = require('./routes/user');
const errorHandler           = require('./middleware/errorHandler');
const { generalLimiter }     = require('./middleware/rateLimiter');
const { passport, initGoogleStrategy } = require('./config/passport');

const app  = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET  = process.env.JWT_SECRET  || 'atoxen_dev_secret';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';
const REFRESH_EXPIRES = '30d';

// ── Ensure uploads dir ──
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ── Security headers ──
app.use(helmet({ crossOriginResourcePolicy: false }));

// ── Compression (gzip all responses) ──
app.use(compression());

// ── Request logging ──
const logFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(morgan(logFormat));

// ── CORS ──
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000',
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ── Body parsers ──
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Passport ──
app.use(passport.initialize());
initGoogleStrategy();

// ── Rate limiter ──
app.use(generalLimiter);

// ══════════════════════════════════════════
// HEALTH CHECK (enhanced)
// ══════════════════════════════════════════
app.get('/health', async (req, res) => {
  const dbStatus = isDBConnected() ? 'connected' : 'disconnected';

  // Test Gemini key is set
  const geminiKey = process.env.GEMINI_API_KEY;
  const geminiStatus = geminiKey && geminiKey !== 'your_gemini_api_key_here'
    ? 'configured' : 'not configured (fallback mode)';

  // Test Google OAuth
  const googleStatus = process.env.GOOGLE_CLIENT_ID ? 'configured' : 'not configured';

  res.json({
    status:    'ok',
    message:   'Atoxen API is running',
    timestamp: new Date().toISOString(),
    version:   '2.0.0',
    uptime:    `${Math.floor(process.uptime())}s`,
    services: {
      database: dbStatus,
      gemini:   geminiStatus,
      google:   googleStatus,
    },
  });
});

// ══════════════════════════════════════════
// REFRESH TOKEN ENDPOINT
// POST /api/auth/refresh
// Body: { refreshToken }
// Returns: { token, refreshToken }
// ══════════════════════════════════════════
app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, error: 'Refresh token is required.' });
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    // Issue new access token (short-lived)
    const newToken = jwt.sign(
      { id: decoded.id, email: decoded.email, role: decoded.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    // Issue new refresh token (long-lived, rotated)
    const newRefreshToken = jwt.sign(
      { id: decoded.id, email: decoded.email, role: decoded.role, type: 'refresh' },
      JWT_SECRET,
      { expiresIn: REFRESH_EXPIRES }
    );

    res.json({ success: true, token: newToken, refreshToken: newRefreshToken });
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid or expired refresh token.' });
  }
});

// ══════════════════════════════════════════
// API ROUTES — versioned at /api/v1 + legacy
// ══════════════════════════════════════════

// Legacy routes (keep for backward compatibility)
app.use('/analyze',         analyzeRouter);
app.use('/analyze-barcode', analyzeBarcodeRouter);
app.use('/products',        productsRouter);

// Auth (both legacy and v1)
app.use('/api/auth',        authRouter);
app.use('/api/auth',        googleAuthRouter);
app.use('/api/v1/auth',     authRouter);

// Versioned API v1
app.use('/api/v1/scans',       scansRouter);
app.use('/api/v1/ingredients', ingredientsRouter);
app.use('/api/v1/products',    productsRouter);
app.use('/api/v1/user',        userRouter);
app.use('/api/v1/analyze',     analyzeRouter);

// Legacy API (keep working)
app.use('/api/scans',       scansRouter);
app.use('/api/ingredients', ingredientsRouter);
app.use('/api/user',        userRouter);

// ── 404 ──
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found.` });
});

// ── Global error handler ──
app.use(errorHandler);

// ══════════════════════════════════════════
// START
// ══════════════════════════════════════════
async function start() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════════╗
  ║         Atoxen AI Backend v2.0           ║
  ║         Running on port ${PORT}              ║
  ╚══════════════════════════════════════════╝

  Health:       http://localhost:${PORT}/health
  Analyze:      POST http://localhost:${PORT}/analyze
  Auth:         http://localhost:${PORT}/api/auth
  Scans:        http://localhost:${PORT}/api/scans  (legacy)
                http://localhost:${PORT}/api/v1/scans (v1)
  Ingredients:  http://localhost:${PORT}/api/v1/ingredients
  Products:     http://localhost:${PORT}/products
  Refresh:      POST http://localhost:${PORT}/api/auth/refresh

  Database:     ${isDBConnected() ? '✓ MongoDB connected' : '✗ Demo mode (no MongoDB)'}
  Gemini AI:    ${process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here' ? '✓ Configured' : '✗ Fallback mode'}
  Google OAuth: ${process.env.GOOGLE_CLIENT_ID ? '✓ Configured' : '✗ Not configured'}
  Compression:  ✓ gzip enabled
  Logging:      ✓ morgan (${logFormat})
    `);
  });
}

start();
module.exports = app;

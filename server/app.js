require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const simulationHandler = require('./socket/simulationHandler');

// ─────────────────────────────────────────
// App bootstrap
// ─────────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// ─────────────────────────────────────────
// Socket.io
// ─────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Register simulation event handlers
simulationHandler(io);

// ─────────────────────────────────────────
// Security: Helmet (HTTP headers)
// ─────────────────────────────────────────
app.use(helmet({
  crossOriginEmbedderPolicy: false, // needed for Socket.io
  contentSecurityPolicy: false,     // disable for dev (Vite HMR)
}));

// ─────────────────────────────────────────
// Rate Limiting
// ─────────────────────────────────────────
// General API limit: 100 requests per 15 min
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please slow down.' },
});

// Stricter limit for auth endpoints: 10 per 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please wait 15 minutes.' },
});

// Strict limit for AI scout (expensive): 5 per hour
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'AI Scout limit reached. You can generate 5 reports per hour.' },
});

app.use('/api', generalLimiter);
app.use('/api/auth', authLimiter);
app.use('/api/ai-scout', aiLimiter);

// ─────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────
// Health check
// ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🏏 CricPath API is live!',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});

// ─────────────────────────────────────────
// Route mounting
// ─────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/match',     require('./routes/match'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/analytics', require('./routes/history'));   // /api/analytics/history
app.use('/api/ai-scout',  require('./routes/aiScout'));
app.use('/api/user',      require('./routes/user'));       // /api/user/profile, /api/user/me

// ─────────────────────────────────────────
// 404 handler
// ─────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─────────────────────────────────────────
// Global error handler
// ─────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ─────────────────────────────────────────
// Start
// ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`🚀 CricPath server running on http://localhost:${PORT}`);
    console.log(`🔌 Socket.io ready`);
    console.log(`🛡️  Rate limiting & Helmet active`);
  });
});

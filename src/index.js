// const express = require('express');
const express = require('express');
const app = express();

// ─── Middleware ─────
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ─── Routes ──────
app.use('/api/users', require('./routes/users'));
app.use('/api/events', require('./routes/events'));
app.use('/api/bookings', require('./routes/bookings'));

// Health check
app.get('/health', (_req, res) => res.json({
   status: 'ok', timestamp: new Date().toISOString()
}));

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.', details: err.message });
});

// ─── Start ────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎟️  Ticket Booking API running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
});

module.exports = app;
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const tripRoutes = require('./routes/tripRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS - allow requests from Vite default port 5173
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

// Request parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Health Check route
app.get('/api/health', async (req, res) => {
  try {
    const dbCheck = await db.pool.query('SELECT NOW()');
    res.json({
      status: 'UP',
      message: 'SmartTrip Planner API is fully operational',
      dbConnection: 'Healthy',
      timestamp: dbCheck.rows[0].now
    });
  } catch (err) {
    res.status(500).json({
      status: 'DOWN',
      message: 'SmartTrip Planner API has database connection issues',
      error: err.message
    });
  }
});

// Map routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/feedbacks', feedbackRoutes);


// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Endpoint ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack);
  res.status(500).json({
    message: 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Start listening
db.checkAndInitializeDB().then(() => {
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(` SmartTrip Planner Server Running on Port ${PORT}`);
    console.log(` Health check at: http://localhost:${PORT}/api/health`);
    console.log(`===============================================`);
  });
}).catch(err => {
  console.error('Critical database initialization error:', err);
  process.exit(1);
});

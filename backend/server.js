require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = async () => {
  const conn = require('./config/db');
  await conn();
};
const ticketRoutes = require('./routes/ticketRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Establish Database Connection
connectDB();

// Global Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

// Routes Mount
app.use('/tickets', ticketRoutes);

// Catch-all route for unmatched endpoints
app.use('*', (req, res, next) => {
  const err = new Error(`Cannot find ${req.originalUrl} on this server`);
  err.status = 404;
  next(err);
});

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
// Bypasses app.listen in Vercel serverless environment (where port is managed dynamically)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running in production-ready mode on port ${PORT}`);
  });
}

module.exports = app;

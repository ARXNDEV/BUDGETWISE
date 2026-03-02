const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const errorHandler = require('./middleware/errorHandler');

// Jobs
const startMonthlyReportJob = require('./jobs/monthlyReportJob');

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:3005', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'BudgetWise API running' }));

// Error handler (must be last)
app.use(errorHandler);

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/budgetwise')
  .then(() => {
    console.log('✅ Connected to MongoDB');

    // Start the cron job
    startMonthlyReportJob();

    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

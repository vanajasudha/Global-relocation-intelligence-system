require("dotenv").config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
// Initialize environment variables typically done via dotenv
// require('dotenv').config();

const { errorHandler } = require('./src/middlewares/errorHandler');
const apiRoutes = require('./src/routes/api.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware Setup
app.use(helmet());            // Security headers
app.use(cors());              // Cross-Origin Resource Sharing
app.use(express.json());      // Parse JSON payload
app.use(morgan('dev'));       // Request logging

// Root Route
app.get('/', (req, res) => {
    res.send('Welcome to the Global Relocation Engine API. Please use the frontend application to interact with the engine, or POST to /api/analyze.');
});

// Health Check Route
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Engine Backend is running flawlessly', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api', apiRoutes);

// Global Error Handler Middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Global Relocation Engine starting on http://localhost:${PORT}`);
});

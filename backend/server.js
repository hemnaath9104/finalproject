const express = require('express');
const cors = require('cors'); // <-- 1. IMPORT CORS
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/authRoutes');
const recordRoutes = require('./routes/recordRoutes');

const app = express();

// Middleware to parse JSON bodies
app.use(cors()); // <-- 2. USE CORS (Put this before your routes!)
app.use(express.json());

// API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/records', recordRoutes);

// Basic health check route
app.get('/', (req, res) => {
    res.send('Medical Record Relayer Backend V2 is running.');
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running securely on port ${PORT}`);
});
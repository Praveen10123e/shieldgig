const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const axios = require('axios');

const connectDB = require('./config/db');
const { startMonitoring } = require('./services/monitoringService');

// Load env variables
dotenv.config();

// Connect database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
    cors({
        origin: [
            'http://localhost:5173',
            'http://localhost:5174'
        ],
        credentials: true
    })
);

app.use(helmet());

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}


// Root route
app.get('/', (req, res) => {
    res.send('ShieldGig Backend API is running...');
});





/* -------------------------------------------------
   MAIN API ROUTES
--------------------------------------------------*/

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/policies', require('./routes/policyRoutes'));
app.use('/api/claims', require('./routes/claimRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/risk', require('./routes/riskRoutes'));


// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});


// Start monitoring workers
startMonitoring();
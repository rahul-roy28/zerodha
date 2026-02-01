const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const authRouter = require('./routes/authRoutes');
const watchlistRouter = require('./routes/watchlistRoutes');
const instrumentRouter = require('./routes/instrumentRoutes');
const orderRouter = require('./routes/orderRoutes');
const portfolioRouter = require('./routes/portfolioRoutes');
const { errorHandler, AppError } = require('./middlewares/errorMiddleware');

const app = express();

// --- Global Middleware ---

// Set security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// --- Routes ---
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/watchlists', watchlistRouter);
app.use('/api/v1/instruments', instrumentRouter);
app.use('/api/v1/orders', orderRouter);
app.use('/api/v1/portfolio', portfolioRouter);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'Server is healthy' });
});

// Handle Unhandled Routes
// Handle Unhandled Routes
app.use((req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;

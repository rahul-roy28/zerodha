const express = require('express');
const app = express();
const port = 5001;

// Import Routers
const authRouter = require('./routes/authRoutes');
const watchlistRouter = require('./routes/watchlistRoutes');
const instrumentRouter = require('./routes/instrumentRoutes');
const orderRouter = require('./routes/orderRoutes');
const portfolioRouter = require('./routes/portfolioRoutes');

console.log('Routers imported');

try {
    app.use('/api/v1/auth', authRouter);
    console.log('Auth mounted');
    app.use('/api/v1/watchlists', watchlistRouter);
    console.log('Watchlist mounted');
    app.use('/api/v1/instruments', instrumentRouter);
    console.log('Instruments mounted');
    app.use('/api/v1/orders', orderRouter);
    console.log('Orders mounted');
    app.use('/api/v1/portfolio', portfolioRouter);
    console.log('Portfolio mounted');
} catch (e) {
    console.error('Mounting Error:', e);
}

app.listen(port, () => {
    console.log(`Test Server listening on port ${port}`);
});

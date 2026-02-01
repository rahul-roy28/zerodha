require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const Instrument = require('../models/Instrument');
const connectDB = require('../config/db');

const nifty50Stocks = [
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', price: 2400 },
    { symbol: 'TCS', name: 'Tata Consultancy Services', price: 3500 },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', price: 1600 },
    { symbol: 'INFY', name: 'Infosys Ltd', price: 1400 },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', price: 950 },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', price: 2500 },
    { symbol: 'ITC', name: 'ITC Ltd', price: 440 },
    { symbol: 'SBIN', name: 'State Bank of India', price: 580 },
    { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', price: 880 },
    { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', price: 1800 },
    { symbol: 'LTIM', name: 'LTIMindtree Ltd', price: 5100 },
    { symbol: 'AXISBANK', name: 'Axis Bank Ltd', price: 980 },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', price: 620 },
    { symbol: 'LT', name: 'Larsen & Toubro Ltd', price: 2600 },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', price: 7100 },
    { symbol: 'MARUTI', name: 'Maruti Suzuki India', price: 9600 },
    { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', price: 3300 },
    { symbol: 'HCLTECH', name: 'HCL Technologies', price: 1150 },
    { symbol: 'TITAN', name: 'Titan Company Ltd', price: 3000 },
    { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical', price: 1100 }
];

const seedInstruments = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected for Seeding');

        // Clear existing instruments
        await Instrument.deleteMany();
        console.log('Cleared existing instruments');

        const instruments = nifty50Stocks.map(stock => {
            const lastPrice = stock.price;
            const previousClose = lastPrice * (1 + (Math.random() * 0.02 - 0.01)); // +/- 1%
            const open = previousClose * (1 + (Math.random() * 0.01 - 0.005));
            const high = Math.max(lastPrice, open) * (1 + Math.random() * 0.01);
            const low = Math.min(lastPrice, open) * (1 - Math.random() * 0.01);

            return {
                symbol: stock.symbol,
                name: stock.name,
                exchange: 'NSE',
                lastPrice: parseFloat(lastPrice.toFixed(2)),
                open: parseFloat(open.toFixed(2)),
                high: parseFloat(high.toFixed(2)),
                low: parseFloat(low.toFixed(2)),
                previousClose: parseFloat(previousClose.toFixed(2)),
                close: 0, // Market is technically 'open' in simulation
                percentChange: parseFloat(((lastPrice - previousClose) / previousClose * 100).toFixed(2)),
                volume: Math.floor(Math.random() * 1000000)
            };
        });

        await Instrument.insertMany(instruments);
        console.log(`Seeded ${instruments.length} instruments successfully.`);

        process.exit();
    } catch (error) {
        console.error('Seeding Error:', error);
        process.exit(1);
    }
};

seedInstruments();

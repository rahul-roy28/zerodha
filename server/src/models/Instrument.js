const mongoose = require('mongoose');

const instrumentSchema = new mongoose.Schema({
    symbol: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },
    name: {
        type: String,
        required: true
    },
    exchange: {
        type: String,
        enum: ['NSE', 'BSE'],
        default: 'NSE',
        required: true
    },
    type: {
        type: String,
        enum: ['EQUITY', 'FUTURE', 'OPTION'],
        default: 'EQUITY'
    },
    lastPrice: { type: Number, required: true },
    open: { type: Number },
    high: { type: Number },
    low: { type: Number },
    close: { type: Number }, // Today's close (updated at end of day)
    previousClose: { type: Number, required: true },

    // Calculated fields
    percentChange: { type: Number },

    volume: { type: Number, default: 0 },
    lotSize: { type: Number, default: 1 }
}, {
    timestamps: true
});

// Indexes
instrumentSchema.index({ symbol: 1, exchange: 1 }, { unique: true });
instrumentSchema.index({ name: 'text', symbol: 'text' }); // Text index for search

const Instrument = mongoose.model('Instrument', instrumentSchema);
module.exports = Instrument;

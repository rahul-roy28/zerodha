const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    instrument: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Instrument',
        required: true
    },
    qty: {
        type: Number,
        required: true,
        min: 1
    },
    price: { // Execution Price
        type: Number,
        required: true
    },
    tradeType: {
        type: String,
        enum: ['BUY', 'SELL'],
        required: true
    },
    productType: {
        type: String,
        enum: ['CNC', 'MIS'],
        required: true
    },
    tradeDate: {
        type: Date,
        default: Date.now,
        index: true // Useful for daily reporting
    }
}, {
    timestamps: true
});

const Trade = mongoose.model('Trade', tradeSchema);
module.exports = Trade;

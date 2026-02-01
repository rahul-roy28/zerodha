const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    instrument: { // Snapshot of instrument details at time of order
        id: { type: mongoose.Schema.Types.ObjectId, ref: 'Instrument', required: true },
        symbol: { type: String, required: true },
        exchange: { type: String, required: true }
    },
    orderType: {
        type: String,
        enum: ['BUY', 'SELL'],
        required: true
    },
    productType: {
        type: String,
        enum: ['CNC', 'MIS'], // CNC=Delivery, MIS=Intraday
        required: true
    },
    orderMode: {
        type: String,
        enum: ['MARKET', 'LIMIT'],
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: { // Limit Price
        type: Number,
        required: function () { return this.orderMode === 'LIMIT'; }
    },
    status: {
        type: String,
        enum: ['PENDING', 'EXECUTED', 'REJECTED', 'CANCELLED'],
        default: 'PENDING',
        index: true
    },
    filledQuantity: {
        type: Number,
        default: 0
    },
    averagePrice: { // Execution Price
        type: Number,
        default: 0
    },
    rejectionReason: String
}, {
    timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;

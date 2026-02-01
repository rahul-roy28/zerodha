const mongoose = require('mongoose');

const positionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    instrument: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Instrument',
        required: true
    },
    productType: {
        type: String,
        enum: ['MIS', 'CNC'], // Usually MIS, but sometimes CNC intraday is shown here too. We stick to MIS for distinct separation.
        default: 'MIS'
    },
    buyQty: {
        type: Number,
        default: 0
    },
    buyAvg: {
        type: Number,
        default: 0
    },
    buyValue: {
        type: Number,
        default: 0
    },
    sellQty: {
        type: Number,
        default: 0
    },
    sellAvg: {
        type: Number,
        default: 0
    },
    sellValue: {
        type: Number,
        default: 0
    },
    netQty: {
        type: Number,
        default: 0
    }, // buyQty - sellQty
    realizedPnl: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index: Unique position per instrument per user
positionSchema.index({ user: 1, instrument: 1, productType: 1 }, { unique: true });

const Position = mongoose.model('Position', positionSchema);
module.exports = Position;

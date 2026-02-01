const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema({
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
    qty: {
        type: Number,
        required: true,
        default: 0
    },
    avgCost: {
        type: Number,
        required: true,
        default: 0
    }
}, {
    timestamps: true
});

// Index: Unique holding per instrument per user
holdingSchema.index({ user: 1, instrument: 1 }, { unique: true });

const Holding = mongoose.model('Holding', holdingSchema);
module.exports = Holding;

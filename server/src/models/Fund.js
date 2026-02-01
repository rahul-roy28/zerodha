const mongoose = require('mongoose');

const fundSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    availableCash: {
        type: Number,
        default: 100000, // Giving 1 Lakh dummy money
        min: 0
    },
    marginUsed: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

fundSchema.virtual('totalBalance').get(function () {
    return this.availableCash + this.marginUsed;
});

const Fund = mongoose.model('Fund', fundSchema);
module.exports = Fund;

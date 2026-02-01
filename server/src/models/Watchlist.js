const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        default: 'Marketwatch'
    },
    instruments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Instrument'
    }]
}, {
    timestamps: true
});

// Compound index to prevent duplicate watchlist names per user (optional, but good practice)
watchlistSchema.index({ user: 1, name: 1 }, { unique: true });

const Watchlist = mongoose.model('Watchlist', watchlistSchema);
module.exports = Watchlist;

const Watchlist = require('../models/Watchlist');
const Instrument = require('../models/Instrument');
const catchAsync = require('../utils/catchAsync');
const { AppError } = require('../middlewares/errorMiddleware');

const getWatchlists = catchAsync(async (req, res, next) => {
    const watchlists = await Watchlist.find({ user: req.user.id })
        .populate('instruments'); // Populate instrument details for UI

    res.status(200).json({
        status: 'success',
        results: watchlists.length,
        data: {
            watchlists
        }
    });
});

const createWatchlist = catchAsync(async (req, res, next) => {
    const { name } = req.body;

    // Check limit (Max 7 watchlists)
    const count = await Watchlist.countDocuments({ user: req.user.id });
    if (count >= 7) {
        return next(new AppError('You cannot have more than 7 watchlists', 400));
    }

    const newWatchlist = await Watchlist.create({
        user: req.user.id,
        name: name || `Watchlist ${count + 1}`,
        instruments: []
    });

    res.status(201).json({
        status: 'success',
        data: {
            watchlist: newWatchlist
        }
    });
});

const addToWatchlist = catchAsync(async (req, res, next) => {
    const { watchlistId } = req.params;
    const { instrumentId } = req.body;

    const watchlist = await Watchlist.findOne({ _id: watchlistId, user: req.user.id });

    if (!watchlist) {
        return next(new AppError('No watchlist found with that ID', 404));
    }

    if (watchlist.instruments.length >= 50) {
        return next(new AppError('Watchlist cannot have more than 50 instruments', 400));
    }

    // Check if already exists
    if (watchlist.instruments.includes(instrumentId)) {
        return next(new AppError('Instrument already in watchlist', 400));
    }

    watchlist.instruments.push(instrumentId);
    await watchlist.save();

    res.status(200).json({
        status: 'success',
        data: {
            watchlist
        }
    });
});

const removeFromWatchlist = catchAsync(async (req, res, next) => {
    const { watchlistId, instrumentId } = req.params;

    const watchlist = await Watchlist.findOne({ _id: watchlistId, user: req.user.id });

    if (!watchlist) {
        return next(new AppError('No watchlist found with that ID', 404));
    }

    watchlist.instruments = watchlist.instruments.filter(
        id => id.toString() !== instrumentId
    );

    await watchlist.save();

    res.status(200).json({
        status: 'success',
        data: {
            watchlist
        }
    });
});

module.exports = {
    getWatchlists,
    createWatchlist,
    addToWatchlist,
    removeFromWatchlist
};

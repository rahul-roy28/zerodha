const Holding = require('../models/Holding');
const Position = require('../models/Position');
const catchAsync = require('../utils/catchAsync');

const getHoldings = catchAsync(async (req, res, next) => {
    const holdings = await Holding.find({ user: req.user.id })
        .populate('instrument', 'symbol name lastPrice percentChange');

    res.status(200).json({
        status: 'success',
        results: holdings.length,
        data: {
            holdings
        }
    });
});

const getPositions = catchAsync(async (req, res, next) => {
    const positions = await Position.find({ user: req.user.id })
        .populate('instrument', 'symbol name lastPrice percentChange');

    res.status(200).json({
        status: 'success',
        results: positions.length,
        data: {
            positions
        }
    });
});

module.exports = {
    getHoldings,
    getPositions
};

const Instrument = require('../models/Instrument');
const catchAsync = require('../utils/catchAsync');
const { AppError } = require('../middlewares/errorMiddleware');

const getAllInstruments = catchAsync(async (req, res, next) => {
    const instruments = await Instrument.find().select('symbol name exchange lastPrice percentChange');

    res.status(200).json({
        status: 'success',
        results: instruments.length,
        data: {
            instruments
        }
    });
});

const getInstrumentBySymbol = catchAsync(async (req, res, next) => {
    const { symbol } = req.params;
    const instrument = await Instrument.findOne({ symbol: symbol.toUpperCase() });

    if (!instrument) {
        return next(new AppError('Instrument not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            instrument
        }
    });
});

module.exports = {
    getAllInstruments,
    getInstrumentBySymbol
};

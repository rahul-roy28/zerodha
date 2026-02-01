const Fund = require('../models/Fund');
const { AppError } = require('../middlewares/errorMiddleware');

const getFund = async (userId) => {
    let fund = await Fund.findOne({ user: userId });
    if (!fund) {
        // Auto-create wallet for new users if not exists (simulated free money)
        fund = await Fund.create({ user: userId });
    }
    return fund;
};

const blockMargin = async (userId, amount) => {
    // Atomic decrement: Condition ensures availableCash >= amount
    const fund = await Fund.findOneAndUpdate(
        { user: userId, availableCash: { $gte: amount } },
        {
            $inc: { availableCash: -amount, marginUsed: amount }
        },
        { new: true }
    );

    if (!fund) {
        throw new AppError('Insufficient funds to place this order', 400);
    }

    return fund;
};

const releaseMargin = async (userId, amount) => {
    const fund = await Fund.findOneAndUpdate(
        { user: userId },
        {
            $inc: { availableCash: amount, marginUsed: -amount }
        },
        { new: true }
    );
    return fund;
};

module.exports = {
    getFund,
    blockMargin,
    releaseMargin
};

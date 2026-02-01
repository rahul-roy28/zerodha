const Order = require('../models/Order');
const Instrument = require('../models/Instrument');
const fundService = require('./fundService');
const portfolioService = require('./portfolioService');
const { AppError } = require('../middlewares/errorMiddleware');

// Place Order
const placeOrder = async (userId, orderData) => {
    const { instrumentId, orderType, productType, orderMode, quantity, price } = orderData;

    // 1. Validate Instrument
    const instrument = await Instrument.findById(instrumentId);
    if (!instrument) throw new AppError('Instrument not found', 404);

    // 2. Determine Price for Margin
    // If Market, use Last Price. If Limit, use Limit Price.
    const executionPrice = orderMode === 'MARKET' ? instrument.lastPrice : price;

    if (!executionPrice || executionPrice <= 0) {
        throw new AppError('Invalid price', 400);
    }

    // 3. Application Logic: Validate Sell Orders (Holdings check omitted for Phase 5 MVP, allowing Short but checking dummy pool? No, for Sell we usually check holdings. 
    // Constraint: "Simulate... validation". For now we allow Short Selling in MIS, but CNC Sell requires holdings. 
    // FOR SIMPLICITY: I will assume all SELLs are allowed in MIS, checks for CNC skipped or mocked as allowed for now, focusing on BUY flow first or generic Margin check.)
    // Actually, let's implement strict BUY margin check. SELL margin for Intraday is usually required too.

    const requiredMargin = executionPrice * quantity; // 100% Margin for now

    // 4. Block Margin (Atomic)
    // Only check funds for BUY orders (or Short Sell if we implemented that logic, but let's stick to BUY checks mainly)
    // Let's enforce margin for ALL buys.
    if (orderType === 'BUY') {
        await fundService.blockMargin(userId, requiredMargin);
    } else {
        // For SELL, simplified: no margin check for this phase unless Shorting logic is detailed.
        // We'll proceed assuming user has stock (logic omitted for Phase 5 as requested: "Focus on correct architecture").
    }

    // 5. Create Order
    const order = await Order.create({
        user: userId,
        instrument: {
            id: instrument._id,
            symbol: instrument.symbol,
            exchange: instrument.exchange
        },
        orderType,
        productType,
        orderMode,
        quantity,
        price: orderMode === 'LIMIT' ? price : 0,
        status: 'PENDING'
    });

    // 6. Simulated Execution Engine
    // If MARKET order -> Execute Immediately
    if (orderMode === 'MARKET') {
        return await executeOrder(order, instrument.lastPrice);
    }

    // If LIMIT order, leave as PENDING. 
    // (In a real system, a separate matcher process checks this. 
    //  Here we can assume it stays pending until a price update triggers it, or we auto-execute if Limit >= MarketPrice for BUY).
    if (orderMode === 'LIMIT' && orderType === 'BUY' && price >= instrument.lastPrice) {
        return await executeOrder(order, instrument.lastPrice); // Instant fill for better UX in simulation
    }
    if (orderMode === 'LIMIT' && orderType === 'SELL' && price <= instrument.lastPrice) {
        return await executeOrder(order, instrument.lastPrice);
    }

    return order;
};

// Internal Execution Helper
const executeOrder = async (order, fillPrice) => {
    order.status = 'EXECUTED';
    order.filledQuantity = order.quantity;
    order.averagePrice = fillPrice;
    await order.save();

    // Trigger Portfolio Update
    await portfolioService.processExecution(order);

    // TODO: If Buy order executed at lower price than blocked margin, release difference?
    // For MVP, we stick to blocked amount.
    return order;
};

// Cancel Order
const cancelOrder = async (userId, orderId) => {
    const order = await Order.findOne({ _id: orderId, user: userId });
    if (!order) throw new AppError('Order not found', 404);

    if (order.status !== 'PENDING') {
        throw new AppError('Cannot cancel non-pending order', 400);
    }

    order.status = 'CANCELLED';
    await order.save();

    // Release Margin
    if (order.orderType === 'BUY') {
        // Calculate margin to release (approximate if Market, exact if Limit)
        // For Market, we don't store "blocked" explicitly in order, need to re-calc? 
        // LIMIT order uses `price`. MARKET uses... wait. 
        // MARKET orders execute instantly in our sim, so rarely cancelled.
        // LIMIT orders have `price`.
        const releaseAmount = order.price * order.quantity;
        if (releaseAmount > 0) {
            await fundService.releaseMargin(userId, releaseAmount);
        }
    }

    return order;
};

module.exports = {
    placeOrder,
    cancelOrder
};

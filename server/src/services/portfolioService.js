const Trade = require('../models/Trade');
const Holding = require('../models/Holding');
const Position = require('../models/Position');

const processExecution = async (order) => {
    // 1. Log Trade
    const trade = await Trade.create({
        user: order.user,
        order: order._id,
        instrument: order.instrument.id,
        qty: order.filledQuantity,
        price: order.averagePrice,
        tradeType: order.orderType,
        productType: order.productType,
        tradeDate: new Date()
    });

    // 2. Update Portfolio
    if (order.productType === 'CNC') {
        await updateHolding(order, trade);
    } else {
        await updatePosition(order, trade);
    }

    return trade;
};

const updateHolding = async (order, trade) => {
    let holding = await Holding.findOne({
        user: order.user,
        instrument: order.instrument.id
    });

    if (!holding) {
        if (order.orderType === 'SELL') return; // Cannot sell what you don't have
        holding = new Holding({
            user: order.user,
            instrument: order.instrument.id,
            qty: 0,
            avgCost: 0
        });
    }

    const tradeQty = trade.qty;
    const tradePrice = trade.price;

    if (order.orderType === 'BUY') {
        // Weighted Average
        const currentVal = holding.qty * holding.avgCost;
        const newVal = tradeQty * tradePrice;
        holding.avgCost = (currentVal + newVal) / (holding.qty + tradeQty);
        holding.qty += tradeQty;
    } else {
        // SELL
        holding.qty -= tradeQty;
        // Avg Cost usually doesn't change on Sell in simple avg systems, 
        // realized P&L is (SellPrice - AvgPrice) * Qty. 
        // Logic for P&L tracking from Holdings is complex, usually separate ledger.
        // We just reduce quantity here for MVP.
        if (holding.qty <= 0) {
            // Remove holding if 0 ?? Or keep with 0 qty? Zerodha keeps it for T+1 then removes.
            // We delete if 0 for cleanliness in simulation.
            return await Holding.deleteOne({ _id: holding._id });
        }
    }

    await holding.save();
};

const updatePosition = async (order, trade) => {
    let position = await Position.findOne({
        user: order.user,
        instrument: order.instrument.id,
        productType: 'MIS' // Explicitly MIS
    });

    if (!position) {
        position = new Position({
            user: order.user,
            instrument: order.instrument.id,
            productType: 'MIS'
        });
    }

    const qty = trade.qty;
    const price = trade.price;

    if (order.orderType === 'BUY') {
        position.buyQty += qty;
        position.buyValue += (qty * price);
        position.buyAvg = position.buyValue / position.buyQty;
    } else {
        position.sellQty += qty;
        position.sellValue += (qty * price);
        position.sellAvg = position.sellValue / position.sellQty;
    }

    position.netQty = position.buyQty - position.sellQty;

    // Realized P&L Calculation (Intraday)
    // Formula: (SellAvg - BuyAvg) * Min(BuyQty, SellQty) usually works for closed component.
    // Simpler: If NetQty is 0, P&L is SellVal - BuyVal.
    // If NetQty != 0, we have an open position.
    // Realized PnL is tricky to update incrementally without lot matching.
    // Approximate: Realized = (SellAvg - BuyAvg) * ExecutedMatchingQty?
    // Let's stick to: Total P&L = (SellVal - BuyVal) + (NetQty * CMP).
    // The 'realizedPnl' field in DB is often a store for booked profit.
    // For MVP, we can rely on frontend calculating P&L dynamically from BuyAvg/SellAvg,
    // or we calculate strictly Realized here.

    // Simple realized approach:
    // If we are reducing exposure, we realize P&L.
    // This is complex to do perfectly without FIFO stack.
    // We will leave realizedPnl as 0 for now and let the Net Value logic speak for itself in UI.

    await position.save();
};

module.exports = {
    processExecution
};

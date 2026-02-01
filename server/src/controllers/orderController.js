const orderService = require('../services/orderService');
const Order = require('../models/Order'); // Direct access for lists (CQRS Style separation usually better but Mongoose `find` is okay here)
const catchAsync = require('../utils/catchAsync');
const { AppError } = require('../middlewares/errorMiddleware');

const createOrder = catchAsync(async (req, res, next) => {
    // UserId from Auth middleware
    const order = await orderService.placeOrder(req.user.id, req.body);

    res.status(201).json({
        status: 'success',
        data: {
            order
        }
    });
});

const getOrders = catchAsync(async (req, res, next) => {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');

    res.status(200).json({
        status: 'success',
        results: orders.length,
        data: {
            orders
        }
    });
});

const cancelOrder = catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const order = await orderService.cancelOrder(req.user.id, id);

    res.status(200).json({
        status: 'success',
        data: {
            order
        }
    });
});

module.exports = {
    createOrder,
    getOrders,
    cancelOrder
};

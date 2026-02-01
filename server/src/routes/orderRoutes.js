const express = require('express');
const orderController = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
    .post(orderController.createOrder)
    .get(orderController.getOrders);

router.route('/:id/cancel')
    .put(orderController.cancelOrder);

module.exports = router;

const express = require('express');
const watchlistController = require('../controllers/watchlistController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect); // Protect all routes

router.route('/')
    .get(watchlistController.getWatchlists)
    .post(watchlistController.createWatchlist);

router.route('/:watchlistId/add')
    .post(watchlistController.addToWatchlist);

router.route('/:watchlistId/remove/:instrumentId')
    .delete(watchlistController.removeFromWatchlist);

module.exports = router;

const express = require('express');
const portfolioController = require('../controllers/portfolioController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/holdings', portfolioController.getHoldings);
router.get('/positions', portfolioController.getPositions);

module.exports = router;

const express = require('express');
const instrumentController = require('../controllers/instrumentController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', instrumentController.getAllInstruments);
router.get('/:symbol', instrumentController.getInstrumentBySymbol);

module.exports = router;

const express = require('express');
const { calculateRisk } = require('../controllers/riskController');

const router = express.Router();

router.get('/', calculateRisk);

module.exports = router;

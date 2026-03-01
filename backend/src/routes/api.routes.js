const express = require('express');
const router = express.Router();
const { analyzeLocations } = require('../controllers/analyze.controller');

// POST /api/analyze - The main endpoint for orchestrating intelligence gathering
router.post('/analyze', analyzeLocations);

module.exports = router;

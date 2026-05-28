// routes/cafeRoutes.js
const express = require('express');
const router = express.Router();
const cafeController = require('../controllers/cafeController');

// Define your proximity endpoint
// This maps to: GET /api/cafes/nearby
router.get('/nearby', cafeController.getNearbyCafes);

// CRITICAL: Express will crash without this export statement!
module.exports = router;
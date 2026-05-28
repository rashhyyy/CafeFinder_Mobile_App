// cafe-finder-backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { signup, login, forgotPassword, resetPassword } = require('../controllers/authController');

// Binds the URL path /api/auth/signup to our controller function
router.post('/signup', signup);

// Binds the URL path /api/auth/login to our login controller function
router.post('/login', login);

// Binds the recovery verification system endpoints
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// This line is critical! It exports the router instance so server.js can read it
module.exports = router;
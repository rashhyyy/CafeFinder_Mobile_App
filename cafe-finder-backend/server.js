require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Fire up MongoDB connection
connectDB();

// Core Middleware
app.use(cors());
app.use(express.json()); // Essential! Allows your server to read text sent from your app

// Form Parsing Middleware (Allows the admin dashboard to process toggle actions)
app.use(express.urlencoded({ extended: true }));

// Custom Ngrok Intercept Bypass Middleware
// This prevents Ngrok from serving its initial HTML warning page to your mobile app
app.use((req, res, next) => {
  res.setHeader('ngrok-skip-browser-warning', 'true');
  next();
});

// Set up EJS Template Engine to render the visual Admin web views
app.set('view engine', 'ejs');

// Mount your API router endpoints
app.use('/api/auth', require('./routes/authRoutes'));

// MOUNT CAFE ROUTER (Added this to handle your /api/cafes/nearby requests)
app.use('/api/cafes', require('./routes/cafeRoutes'));

// Mount the Visual Admin Web Dashboard Panel Route
app.use('/admin', require('./routes/adminRoutes'));

// Simple backend status check link
app.get('/health', (req, res) => {
  res.status(200).json({ status: "healthy", message: "Cafe Finder Brain is Active!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Café Finder Engine online on port: ${PORT}`));
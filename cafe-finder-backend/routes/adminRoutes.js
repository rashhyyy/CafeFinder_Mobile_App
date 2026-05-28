const express = require('express');
const router = express.Router();
const User = require('../models/User');

// @desc    Render visual web dashboard tracking metrics safely
// @route   GET /admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    // 1. Fetch all documents from your MongoDB user collection safely
    const users = (await User.find()) || [];

    // 2. Count total registered profiles dynamically from the array
    const totalUsers = users.length;

    // 3. Count active profiles safely checking if the isActive field exists
    const activeUsers = users.filter(user => user.isActive !== false).length;

    // 4. Send this verified data directly to your dashboard views folder
    return res.render('dashboard', { 
      users: users, 
      totalUsers: totalUsers, 
      activeUsers: activeUsers 
    });
  } catch (error) {
    console.error("Dashboard Render Error Details:", error);
    return res.status(500).send(`Admin Panel Rendering Error: ${error.message}`);
  }
});

// @desc    Toggle user active/inactive account status instantly
// @route   POST /admin/users/toggle-status/:id
router.post('/users/toggle-status/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      // If isActive doesn't exist yet on old records, default it to true, then flip it
      const currentStatus = user.isActive !== false;
      user.isActive = !currentStatus;
      await user.save();
    }
    res.redirect('/admin/dashboard');
  } catch (error) {
    res.status(500).send('Failed to update account state');
  }
});

module.exports = router;
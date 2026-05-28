const Cafe = require('../models/Cafe');
const User = require('../models/User');

// @desc Get system summaries for Dashboard Metrics
// @route GET /api/admin/metrics
// @access Private/Admin
exports.getDashboardMetrics = async (req, res) => {
  try {
    const totalCafes = await Cafe.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const taggedStudySpots = await Cafe.countDocuments({ tags: 'Study' });
    
    res.status(200).json({
      success: true,
      metrics: { totalCafes, totalUsers, taggedStudySpots }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server failed processing aggregation metrics', error: error.message });
  }
};

// @desc Create a new café workspace option listing
// @route POST /api/admin/cafes
// @access Private/Admin
exports.createNewCafeListing = async (req, res) => {
  try {
    const { name, address, district, priceRange, tags, longitude, latitude } = req.body;
    
    const newCafe = await Cafe.create({
      name, address, district, priceRange, tags,
      location: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] }
    });
    
    res.status(201).json({ success: true, data: newCafe });
  } catch (error) {
    res.status(400).json({ message: 'Creation validation processes failed', error: error.message });
  }
};
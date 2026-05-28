const mongoose = require('mongoose');

const cafeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true
  },
  // 1. Define the GeoJSON location object structure
  location: {
    type: {
      type: String, 
      enum: ['Point'], // Must be explicitly set to 'Point'
      required: true
    },
    coordinates: {
      type: [Number], // Array layout format: [longitude, latitude]
      required: true
    }
  },
  rating: {
    type: Number,
    default: 0.0,
    min: 0,
    max: 5
  },
  priceRange: {
    type: String, // e.g., "$", "$$", "$$$"
    default: "$$"
  },
  imagePath: {
    type: String, // Path or URL to the cafe asset image
    required: true
  },
  // 2. Category boolean filter tags for your UI pills
  isWifi: { type: Boolean, default: false },
  isOutdoor: { type: Boolean, default: false },
  isVegan: { type: Boolean, default: false },
  isStudy: { type: Boolean, default: false }
}, { timestamps: true });

// 3. CRITICAL: Create the 2dsphere index on the location field
// This enables the backend to run distance calculations ($near and $geoNear queries)
cafeSchema.index({ location: "2dsphere" });

module.exports = mongoose.model('Cafe', cafeSchema);
// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const Cafe = require('./models/Cafe');
const connectDB = require('./config/db');

const sampleCafes = [
  // === KURUNEGALA REAL LOCATION CAFES ===
  {
    name: "Cafe K - Kurunegala",
    address: "No 45 Bauddhaloka Mawatha, Kurunegala",
    location: { type: "Point", coordinates: [80.3647, 7.4872] }, 
    rating: 4.5,
    priceRange: "$$",
    imagePath: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: true,
    isVegan: true,
    isStudy: true
  },
  {
    name: "The Coffee Bean & Tea Leaf - Kurunegala",
    address: "Negombo Road, Kurunegala",
    location: { type: "Point", coordinates: [80.3592, 7.4815] },
    rating: 4.6,
    priceRange: "$$$",
    imagePath: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: false,
    isVegan: false,
    isStudy: true
  },
  {
    name: "Bakehouse Café",
    address: "Colombo Road, Kurunegala",
    location: { type: "Point", coordinates: [80.3610, 7.4760] },
    rating: 4.3,
    priceRange: "$$",
    imagePath: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
    isWifi: false,
    isOutdoor: true,
    isVegan: true,
    isStudy: false
  },

  // === NEGOMBO REAL LOCATION CAFES ===
  {
    name: "The Black Pearl Cafe",
    address: "No 12 Porutota Road, Negombo",
    location: { type: "Point", coordinates: [79.8422, 7.2336] },
    rating: 4.4,
    priceRange: "$$",
    imagePath: "https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: true,
    isVegan: true,
    isStudy: false
  },
  {
    name: "Dolce Vita Negombo",
    address: "No 28 Lewis Place, Negombo",
    location: { type: "Point", coordinates: [79.8408, 7.2214] },
    rating: 4.7,
    priceRange: "$$$",
    imagePath: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: true,
    isVegan: false,
    isStudy: true
  },

  // === COLOMBO REAL LOCATION CAFES ===
  {
    name: "Java Lounge - Jawatta",
    address: "7 Jawatta Rd, Colombo 05",
    location: { type: "Point", coordinates: [79.8605, 6.8942] },
    rating: 4.6,
    priceRange: "$$$",
    imagePath: "https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: true,
    isVegan: false,
    isStudy: true
  },
  {
    name: "Black Cat Café",
    address: "11 Wijerama Mawatha, Colombo 07",
    location: { type: "Point", coordinates: [79.8678, 6.9071] },
    rating: 4.7,
    priceRange: "$$$",
    imagePath: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: true,
    isVegan: true,
    isStudy: true
  },
  {
    name: "The Seed Cafe",
    address: "60 Horton Pl, Colombo 07",
    location: { type: "Point", coordinates: [79.8694, 6.9108] },
    rating: 4.5,
    priceRange: "$$$",
    imagePath: "https://images.unsplash.com/photo-1463796111770-999743c6674e?auto=format&fit=crop&w=800&q=80",
    isWifi: true,
    isOutdoor: true,
    isVegan: true,
    isStudy: true
  }
];

const seedDatabase = async () => {
  await connectDB();
  try {
    await Cafe.deleteMany(); // Clear out old data
    await Cafe.insertMany(sampleCafes);
    console.log("Database seeded successfully with authentic Sri Lankan geographic profiles! 🌱");
    process.exit();
  } catch (err) {
    console.error("Seeding failed: ", err);
    process.exit(1);
  }
};

seedDatabase();
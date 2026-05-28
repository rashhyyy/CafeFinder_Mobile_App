const Cafe = require('../models/Cafe');
const axios = require('axios'); 

exports.getNearbyCafes = async (req, res) => {
  try {
    let { lat, lng, category, limit, search } = req.query;
    const googleApiKey = process.env.GOOGLE_PLACES_API_KEY;

    // --- STEP 1: TEXT SEARCH LOOKUP (e.g., "Colombo", "Nawala", "Alawwa") ---
    if (search && search.trim().length > 0) {
      const searchKeyword = search.trim();
      let googleResults = [];

      // Only attempt to call Google if the API key environment variable exists
      if (googleApiKey) {
        try {
          const googleTextSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent('cafes and restaurants in ' + searchKeyword + ', Sri Lanka')}&key=${googleApiKey}`;
          const googleRes = await axios.get(googleTextSearchUrl);
          
          if (googleRes.data && googleRes.data.status === "OK") {
            googleResults = googleRes.data.results || [];
          } else {
            console.warn("Google API status message:", googleRes.data.status || "No Status");
          }
        } catch (searchError) {
          console.error("Google API failed. Dropping back to local DB processing:", searchError.message);
        }
      }

      // --- MONGODB LOCAL HARDCODED FALLBACK ---
      // This guarantees that even if Google fails or is missing an API key, your hardcoded cafes appear!
      let localCafes = [];
      try {
        localCafes = await Cafe.find({
          $or: [
            { name: { $regex: searchKeyword, $options: 'i' } },
            { address: { $regex: searchKeyword, $options: 'i' } }
          ]
        });
      } catch (dbErr) {
        console.error("Local collection lookup halted:", dbErr.message);
      }

      // Format Google results to match frontend contract structure
      const formattedGoogleCafes = googleResults.map((place) => {
        const photoRef = place.photos && place.photos[0] ? place.photos[0].photo_reference : null;
        const imageUrl = photoRef
          ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${photoRef}&key=${googleApiKey}`
          : 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb';

        const isRestaurant = place.types && place.types.includes('restaurant');

        return {
          _id: place.place_id,
          name: place.name,
          address: place.vicinity || place.formatted_address || 'Sri Lanka',
          rating: place.rating || 4.0,
          imagePath: imageUrl,
          status: place.opening_hours && place.opening_hours.open_now ? 'OPEN' : 'CLOSED',
          priceRange: place.price_level ? '$$$$'.substring(0, place.price_level) : '$$',
          distance: 0,
          tags: [isRestaurant ? 'Restaurant' : 'Cafe', ...(category && category !== 'All' ? [category] : [])]
        };
      });

      // Format local database results to match frontend contract structure
      const formattedLocalCafes = localCafes.map((cafe) => ({
        _id: cafe._id,
        name: cafe.name,
        address: cafe.address,
        rating: cafe.rating || 4.5,
        imagePath: cafe.imagePath || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb',
        status: 'OPEN',
        priceRange: '$$',
        distance: 0,
        tags: ['Local Database', ...(cafe.tags || ['Cafe'])]
      }));

      const combinedCafes = [...formattedLocalCafes, ...formattedGoogleCafes];
      const finalCafes = combinedCafes.slice(0, limit ? parseInt(limit) : 20);
      
      return res.status(200).json({ success: true, data: finalCafes });
    }

    // --- STEP 2: PHYSICAL GPS LOCATION LOOKUP ---
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "Location coordinates required." });
    }

    const latVal = parseFloat(lat);
    const lngVal = parseFloat(lng);
    const searchLimit = limit ? parseInt(limit) : 20;
    let googleResults = [];

    if (googleApiKey) {
      try {
        let googleUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latVal},${lngVal}&radius=50000&key=${googleApiKey}`;
        googleUrl += (category && category !== 'All') ? `&keyword=${encodeURIComponent(category)}` : `&keyword=${encodeURIComponent('coffee cafe')}`;

        const googleRes = await axios.get(googleUrl);
        if (googleRes.data && googleRes.data.status === "OK") {
          googleResults = googleRes.data.results || [];
        }
      } catch (err) {
        console.error("Nearby search failed:", err.message);
      }
    }

    let databaseCafes = [];
    try {
      databaseCafes = await Cafe.find({});
    } catch (e) {
      console.error("Local database read error:", e.message);
    }

    const formattedGoogleCafes = googleResults.map((place) => {
      const photoRef = place.photos && place.photos[0] ? place.photos[0].photo_reference : null;
      const imageUrl = photoRef
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${photoRef}&key=${googleApiKey}`
        : 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb';

      const calculatedDistance = calculateHaversineDistance(latVal, lngVal, place.geometry.location.lat, place.geometry.location.lng);
      const isRestaurant = place.types && place.types.includes('restaurant');

      return {
        _id: place.place_id,
        name: place.name,
        address: place.vicinity || place.formatted_address || 'Sri Lanka',
        rating: place.rating || 4.0,
        imagePath: imageUrl,
        status: place.opening_hours && place.opening_hours.open_now ? 'OPEN' : 'CLOSED',
        priceRange: place.price_level ? '$$$$'.substring(0, place.price_level) : '$$',
        distance: calculatedDistance,
        tags: [isRestaurant ? 'Restaurant' : 'Cafe', ...(category && category !== 'All' ? [category] : [])]
      };
    });

    const formattedLocalCafes = databaseCafes.map((cafe) => {
      const cafeLat = cafe.location && cafe.location.coordinates ? cafe.location.coordinates[1] : latVal;
      const cafeLng = cafe.location && cafe.location.coordinates ? cafe.location.coordinates[0] : lngVal;
      const calculatedDistance = calculateHaversineDistance(latVal, lngVal, cafeLat, cafeLng);

      return {
        _id: cafe._id,
        name: cafe.name,
        address: cafe.address,
        rating: cafe.rating || 4.5,
        imagePath: cafe.imagePath || 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb',
        status: 'OPEN',
        priceRange: '$$',
        distance: calculatedDistance,
        tags: ['Local Database', ...(cafe.tags || ['Cafe'])]
      };
    });

    const totalCombined = [...formattedLocalCafes, ...formattedGoogleCafes];
    totalCombined.sort((a, b) => a.distance - b.distance);
    
    return res.status(200).json({ success: true, data: totalCombined.slice(0, searchLimit) });

  } catch (error) {
    console.error("Global system catch triggered:", error);
    res.status(500).json({ success: false, data: [], message: "Internal application route failure fallback processing." });
  }
};

function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}
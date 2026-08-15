const { query } = require('../db');
const axios = require('axios');
const { resolveLocalDestination } = require('../utils/geoHelper');

// Distance calculator (Haversine formula in km)
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

// Dynamically fetch attractions (offline, local-only fallback generator)
async function fetchDynamicAttractions(destinationId, cityName, lat, lon) {
  try {
    console.log(`Bypassing Nominatim website call for attractions in "${cityName}". Generating fallback attractions...`);
    const attractions = [];

    const fallbacks = [
      { name: `${cityName} City Center Plaza`, category: 'Local Attractions', cost: 0, dur: 1.5, latOffset: 0.005, lonOffset: -0.003 },
      { name: `${cityName} Botanical Gardens`, category: 'Parks', cost: 5.00, dur: 2.0, latOffset: -0.012, lonOffset: 0.008 },
      { name: `${cityName} Museum of History`, category: 'Museums', cost: 15.00, dur: 3.0, latOffset: 0.008, lonOffset: 0.015 },
      { name: `Grand Cathedral of ${cityName}`, category: 'Temples', cost: 0.00, dur: 1.5, latOffset: -0.002, lonOffset: -0.009 },
      { name: `${cityName} Panoramic Tower`, category: 'Local Attractions', cost: 20.00, dur: 2.0, latOffset: 0.014, lonOffset: -0.012 },
      { name: `${cityName} Old Town Bazaar`, category: 'Shopping Areas', cost: 0.00, dur: 2.5, latOffset: -0.006, lonOffset: 0.002 },
      { name: `${cityName} Adventure Park`, category: 'Adventure Spots', cost: 40.00, dur: 4.0, latOffset: 0.025, lonOffset: 0.022 },
      { name: `${cityName} Local Beach & Walkway`, category: 'Beaches', cost: 0.00, dur: 3.0, latOffset: -0.035, lonOffset: -0.040 }
    ];

    for (const item of fallbacks) {
      const attrLat = lat + item.latOffset;
      const attrLon = lon + item.lonOffset;
      const rating = (4.0 + Math.random() * 0.9).toFixed(1);
      const description = `A beautiful ${item.category.toLowerCase().slice(0, -1)} in ${cityName} that showcases local charms.`;
      
      const insertRes = await query(
        `INSERT INTO attractions (destination_id, name, category, description, latitude, longitude, rating, estimated_duration, average_cost) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [destinationId, item.name, item.category, description, attrLat, attrLon, rating, item.dur, item.cost]
      );
      attractions.push(insertRes.rows[0]);
    }

    return attractions;
  } catch (err) {
    console.error('Error generating dynamic attractions:', err.message);
    return [];
  }
}

// POST /api/trips/generate
async function generateItinerary(req, res) {
  const { destination, budget, duration, travel_style, companion_type, start_date } = req.body;

  if (!destination || !budget || !duration || !travel_style || !companion_type) {
    return res.status(400).json({ message: 'All inputs (destination, budget, duration, travel_style, companion_type) are required' });
  }

  const daysCount = parseInt(duration);
  const totalBudget = parseFloat(budget);

  try {
    // 1. Resolve destination
    const cleanInput = destination.trim();
    const cityOnlyName = cleanInput.split(',')[0].trim();

    let destRes = await query(
      `SELECT * FROM destinations 
       WHERE LOWER(city_name) = LOWER($1) 
          OR LOWER(city_name) = LOWER($2) 
          OR LOWER($2) LIKE '%' || LOWER(city_name) || '%' 
          OR LOWER(city_name) LIKE '%' || LOWER($2) || '%' 
       LIMIT 1`,
      [cleanInput, cityOnlyName]
    );
    let dest;

    if (destRes.rows.length === 0) {
      // If destination does not exist in local DB, resolve and create offline
      console.log(`Destination "${destination}" not in DB. Running offline creation...`);
      const resolved = resolveLocalDestination(destination);
      const cityName = resolved.cityName;
      const country = resolved.country;

      const insertDest = await query(
        `INSERT INTO destinations (city_name, country, latitude, longitude, description) 
         VALUES ($1, $2, $3, $4, $5) 
         ON CONFLICT (city_name, country) DO UPDATE SET city_name=EXCLUDED.city_name
         RETURNING *`,
        [cityName, country, resolved.lat, resolved.lon, resolved.description]
      );
      dest = insertDest.rows[0];
    } else {
      dest = destRes.rows[0];
    }

    // 2. Fetch or dynamically populate attractions
    let attractionsRes = await query('SELECT * FROM attractions WHERE destination_id = $1', [dest.id]);
    let attractions = attractionsRes.rows;

    if (attractions.length === 0) {
      attractions = await fetchDynamicAttractions(dest.id, dest.city_name, parseFloat(dest.latitude), parseFloat(dest.longitude));
    }

    // 3. Cost Engine Parameters
    // Companion multiplier
    const companionMultipliers = { 'Solo': 1.0, 'Couple': 2.0, 'Friends': 3.0, 'Family': 3.5 };
    const multiplier = companionMultipliers[companion_type] || 1.0;

    // Accommodation parameters (per night) in INR (Rupees)
    const hotelRates = { 'Budget': 3000.00, 'Standard': 8000.00, 'Luxury': 20000.00 };
    const dailyHotelCost = hotelRates[travel_style] * (multiplier > 2 ? multiplier * 0.75 : multiplier); // discounted for groups sharing rooms
    const totalHotelCost = dailyHotelCost * Math.max(1, daysCount - 1);

    // Food parameters (per day) in INR
    const foodRates = { 'Budget': 1000.00, 'Standard': 3000.00, 'Luxury': 8000.00 };
    const dailyFoodCost = foodRates[travel_style] * multiplier;
    const totalFoodCost = dailyFoodCost * daysCount;

    // Transportation parameters (per day) in INR
    const transportRates = { 'Budget': 500.00, 'Standard': 1500.00, 'Luxury': 5000.00 };
    const dailyTransportCost = transportRates[travel_style] * (multiplier > 2 ? 1.5 : multiplier); // sharing taxis/drivers
    const totalTransportCost = dailyTransportCost * daysCount;

    // Fixed base costs
    const baseCostBeforeAttractions = totalHotelCost + totalFoodCost + totalTransportCost;
    let remainingBudgetForAttractions = totalBudget - baseCostBeforeAttractions;

    // 4. Smart Day-wise Attraction Routing (Proximity algorithm)
    // Deep copy attractions list and track visited
    const pool = attractions.map(a => ({
      ...a,
      latitude: parseFloat(a.latitude),
      longitude: parseFloat(a.longitude),
      average_cost: parseFloat(a.average_cost),
      rating: parseFloat(a.rating),
      estimated_duration: parseFloat(a.estimated_duration),
    }));

    // Sort by rating desc to prioritize top spots
    pool.sort((a, b) => b.rating - a.rating);

    const visited = new Set();
    const itinerary = [];
    let accumulatedAttractionFees = 0;

    let currentLat = parseFloat(dest.latitude);
    let currentLon = parseFloat(dest.longitude);

    // Generate schedule day-by-day
    for (let day = 1; day <= daysCount; day++) {
      const daySchedule = [];
      let dayHoursLeft = 8.0; // 8 hours of active touring per day
      let dayBudgetLeft = daysCount > 0 ? (remainingBudgetForAttractions / daysCount) : 0;
      
      // Keep adding attractions for this day
      while (dayHoursLeft > 0) {
        // Find the closest unvisited attraction that fits the remaining day hours and budget constraints
        let bestCandidate = null;
        let bestDist = Infinity;
        let bestIdx = -1;

        for (let i = 0; i < pool.length; i++) {
          const attr = pool[i];
          if (visited.has(attr.id)) continue;

          // Check if it fits the time
          if (attr.estimated_duration > dayHoursLeft) continue;

          // Budget logic: skip if it exceeds the remaining budget
          const totalCostForGroup = attr.average_cost * 85.00 * multiplier;
          if (remainingBudgetForAttractions > 0 && totalCostForGroup > remainingBudgetForAttractions && travel_style === 'Budget') {
            // In Budget style, strict adherence: skip expensive places
            continue;
          }

          // Calculate distance from current position
          const dist = getDistance(currentLat, currentLon, attr.latitude, attr.longitude);
          if (dist < bestDist) {
            bestDist = dist;
            bestCandidate = attr;
            bestIdx = i;
          }
        }

        // If no candidate fits, stop scheduling for the day
        if (!bestCandidate) break;

        // Add to day schedule
        visited.add(bestCandidate.id);
        
        // Timings calculation
        const startTimeHour = 9 + (8.0 - dayHoursLeft);
        const formatTime = (timeDec) => {
          const hour = Math.floor(timeDec);
          const min = Math.round((timeDec - hour) * 60);
          const ampm = hour >= 12 ? 'PM' : 'AM';
          const hour12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
          return `${hour12}:${min.toString().padStart(2, '0')} ${ampm}`;
        };

        const startTime = formatTime(startTimeHour);
        const endTime = formatTime(startTimeHour + bestCandidate.estimated_duration);

        daySchedule.push({
          id: bestCandidate.id,
          name: bestCandidate.name,
          category: bestCandidate.category,
          description: bestCandidate.description,
          latitude: bestCandidate.latitude,
          longitude: bestCandidate.longitude,
          rating: bestCandidate.rating,
          duration: bestCandidate.estimated_duration,
          cost: bestCandidate.average_cost * 85.00 * multiplier, // cost for the group in Rupees
          unit_cost: bestCandidate.average_cost * 85.00,
          time_slot: `${startTime} - ${endTime}`,
          distance_from_prev_km: bestDist === Infinity ? 0 : parseFloat(bestDist.toFixed(1))
        });

        // Update tracking
        accumulatedAttractionFees += bestCandidate.average_cost * 85.00 * multiplier;
        remainingBudgetForAttractions -= bestCandidate.average_cost * 85.00 * multiplier;
        dayHoursLeft -= bestCandidate.estimated_duration;
        
        // Move current location to this attraction for routing proximity
        currentLat = bestCandidate.latitude;
        currentLon = bestCandidate.longitude;
      }

      // Add lunch spot suggestion for each day (free or general cost included in food budget)
      daySchedule.splice(Math.max(1, Math.floor(daySchedule.length / 2)), 0, {
        id: `lunch-${day}`,
        name: 'Local Food Break',
        category: 'Food Spot',
        description: 'Take a break and try some popular local delicacies recommended nearby.',
        duration: 1.0,
        cost: 0,
        time_slot: '12:30 PM - 1:30 PM',
        is_break: true
      });

      itinerary.push({
        day: day,
        schedule: daySchedule
      });
      
      // Reset current point to destination center at the start of a new day
      currentLat = parseFloat(dest.latitude);
      currentLon = parseFloat(dest.longitude);
    }

    // 5. Finalize budget calculations
    const finalTotalCost = baseCostBeforeAttractions + accumulatedAttractionFees;

    res.json({
      destination: {
        id: dest.id,
        city_name: dest.city_name,
        country: dest.country,
        latitude: parseFloat(dest.latitude),
        longitude: parseFloat(dest.longitude),
        description: dest.description
      },
      duration: daysCount,
      budget: totalBudget,
      travel_style,
      companion_type,
      start_date,
      cost_breakdown: {
        accommodation: parseFloat(totalHotelCost.toFixed(2)),
        food: parseFloat(totalFoodCost.toFixed(2)),
        transportation: parseFloat(totalTransportCost.toFixed(2)),
        attractions: parseFloat(accumulatedAttractionFees.toFixed(2)),
        total: parseFloat(finalTotalCost.toFixed(2)),
        remaining: parseFloat((totalBudget - finalTotalCost).toFixed(2))
      },
      itinerary
    });

  } catch (err) {
    console.error('Itinerary generation error:', err);
    res.status(500).json({ message: 'Error occurred during itinerary generation' });
  }
}

// POST /api/trips (Save trip)
async function saveTrip(req, res) {
  const { destination, budget, duration, travel_style, companion_type, itinerary, total_cost, start_date } = req.body;
  const userId = req.user.id;

  if (!destination || !budget || !duration || !travel_style || !companion_type || !itinerary || total_cost === undefined) {
    return res.status(400).json({ message: 'All trip details are required' });
  }

  try {
    const result = await query(
      `INSERT INTO trips (user_id, destination, budget, duration, travel_style, companion_type, itinerary, total_cost, start_date) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [userId, destination, budget, duration, travel_style, companion_type, JSON.stringify(itinerary), total_cost, start_date]
    );

    res.status(201).json({
      message: 'Trip saved successfully',
      trip: result.rows[0]
    });
  } catch (err) {
    console.error('Save trip error:', err);
    res.status(500).json({ message: 'Database error saving trip' });
  }
}

// GET /api/trips (List user trips with search/filters)
async function getUserTrips(req, res) {
  const userId = req.user.id;
  const { search, style, limit } = req.query;

  try {
    let sql = 'SELECT * FROM trips WHERE user_id = $1';
    const params = [userId];
    let paramIdx = 2;

    if (search) {
      sql += ` AND LOWER(destination) LIKE $${paramIdx}`;
      params.push(`%${search.toLowerCase()}%`);
      paramIdx++;
    }

    if (style) {
      sql += ` AND travel_style = $${paramIdx}`;
      params.push(style);
      paramIdx++;
    }

    sql += ' ORDER BY created_at DESC';

    if (limit) {
      sql += ` LIMIT $${paramIdx}`;
      params.push(parseInt(limit));
    }

    const result = await query(sql, params);
    
    // Parse itinerary JSON for output
    const trips = result.rows.map(trip => ({
      ...trip,
      itinerary: typeof trip.itinerary === 'string' ? JSON.parse(trip.itinerary) : trip.itinerary
    }));

    res.json(trips);
  } catch (err) {
    console.error('Get user trips error:', err);
    res.status(500).json({ message: 'Database error fetching user trips' });
  }
}

// GET /api/trips/:id (Get specific trip)
async function getTripById(req, res) {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const result = await query('SELECT * FROM trips WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const trip = result.rows[0];

    // Check ownership
    if (trip.user_id !== userId) {
      return res.status(403).json({ message: 'Access denied: You do not own this trip' });
    }

    trip.itinerary = typeof trip.itinerary === 'string' ? JSON.parse(trip.itinerary) : trip.itinerary;

    res.json(trip);
  } catch (err) {
    console.error('Get trip by ID error:', err);
    res.status(500).json({ message: 'Database error fetching trip details' });
  }
}

// DELETE /api/trips/:id (Delete trip)
async function deleteTrip(req, res) {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const result = await query('SELECT user_id FROM trips WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (result.rows[0].user_id !== userId) {
      return res.status(403).json({ message: 'Access denied: You do not own this trip' });
    }

    await query('DELETE FROM trips WHERE id = $1', [id]);
    res.json({ message: 'Trip deleted successfully' });
  } catch (err) {
    console.error('Delete trip error:', err);
    res.status(500).json({ message: 'Database error deleting trip' });
  }
}

// POST /api/trips/:id/duplicate (Duplicate trip)
async function duplicateTrip(req, res) {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const result = await query('SELECT * FROM trips WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const trip = result.rows[0];

    // Check ownership
    if (trip.user_id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Insert duplicated trip
    const duplicateRes = await query(
      `INSERT INTO trips (user_id, destination, budget, duration, travel_style, companion_type, itinerary, total_cost, start_date) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [
        userId,
        `${trip.destination} (Copy)`,
        trip.budget,
        trip.duration,
        trip.travel_style,
        trip.companion_type,
        trip.itinerary,
        trip.total_cost,
        trip.start_date
      ]
    );

    const newTrip = duplicateRes.rows[0];
    newTrip.itinerary = typeof newTrip.itinerary === 'string' ? JSON.parse(newTrip.itinerary) : newTrip.itinerary;

    res.status(201).json({
      message: 'Trip duplicated successfully',
      trip: newTrip
    });
  } catch (err) {
    console.error('Duplicate trip error:', err);
    res.status(500).json({ message: 'Database error duplicating trip' });
  }
}

// PUT /api/trips/:id (Update saved trip itinerary/details)
async function updateTrip(req, res) {
  const { id } = req.params;
  const { itinerary, budget, total_cost, start_date } = req.body;
  const userId = req.user.id;

  try {
    const result = await query('SELECT user_id FROM trips WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (result.rows[0].user_id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Build update query
    let updateFields = [];
    let params = [];
    let paramIdx = 1;

    if (itinerary) {
      updateFields.push(`itinerary = $${paramIdx}`);
      params.push(JSON.stringify(itinerary));
      paramIdx++;
    }

    if (budget !== undefined) {
      updateFields.push(`budget = $${paramIdx}`);
      params.push(budget);
      paramIdx++;
    }

    if (total_cost !== undefined) {
      updateFields.push(`total_cost = $${paramIdx}`);
      params.push(total_cost);
      paramIdx++;
    }

    if (start_date !== undefined) {
      updateFields.push(`start_date = $${paramIdx}`);
      params.push(start_date);
      paramIdx++;
    }

    if (params.length === 0) {
      return res.status(400).json({ message: 'No fields provided for update' });
    }

    params.push(id);
    const updateRes = await query(
      `UPDATE trips SET ${updateFields.join(', ')} WHERE id = $${paramIdx} RETURNING *`,
      params
    );

    const updatedTrip = updateRes.rows[0];
    updatedTrip.itinerary = typeof updatedTrip.itinerary === 'string' ? JSON.parse(updatedTrip.itinerary) : updatedTrip.itinerary;

    res.json({
      message: 'Trip updated successfully',
      trip: updatedTrip
    });
  } catch (err) {
    console.error('Update trip error:', err);
    res.status(500).json({ message: 'Database error updating trip' });
  }
}

module.exports = {
  generateItinerary,
  saveTrip,
  getUserTrips,
  getTripById,
  deleteTrip,
  duplicateTrip,
  updateTrip
};

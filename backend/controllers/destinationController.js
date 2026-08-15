const axios = require('axios');
const { query } = require('../db');
const { resolveLocalDestination } = require('../utils/geoHelper');

// Helper to resolve city details offline (no Wikipedia API calls)
async function fetchCityDetailsFromWiki(cityName) {
  console.log(`Bypassing Wikipedia details call for "${cityName}"`);
  return {
    description: `${cityName} is a wonderful destination containing rich local culture, history, and attractions.`,
    thumbnail: null
  };
}

// GET /api/destinations/search?q=city_name
async function searchDestination(req, res) {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ message: 'Search query is required' });
  }

  try {
    // 1. Check if the city exists in our local database
    const dbResult = await query(
      `SELECT * FROM destinations 
       WHERE LOWER(city_name) = LOWER($1) 
          OR LOWER(city_name) LIKE LOWER($2) 
       LIMIT 1`,
      [q.trim(), `%${q.trim()}%`]
    );

    if (dbResult.rows.length > 0) {
      const dbDest = dbResult.rows[0];
      const wiki = await fetchCityDetailsFromWiki(dbDest.city_name);
      return res.json({
        id: dbDest.id,
        city_name: dbDest.city_name,
        country: dbDest.country,
        latitude: parseFloat(dbDest.latitude),
        longitude: parseFloat(dbDest.longitude),
        description: dbDest.description || wiki.description,
        image_url: wiki.thumbnail,
      });
    }

    // Block automatic geocoding & creation for standard users
    if (!req.user || req.user.role !== 'admin') {
      return res.status(404).json({ message: 'Destination not found. Only pre-configured destinations can be selected for planning.' });
    }

    // 2. If not found locally, fetch coordinates using our offline local resolver
    console.log(`City not found in DB. Bypassing Nominatim geocoding for "${q}" and using local resolver...`);
    const resolved = resolveLocalDestination(q);
    const lat = resolved.lat;
    const lon = resolved.lon;
    const cityName = resolved.cityName;
    const country = resolved.country;

    // Check if this matched city name already exists in database
    const secondCheck = await query(
      'SELECT * FROM destinations WHERE LOWER(city_name) = LOWER($1) AND LOWER(country) = LOWER($2)',
      [cityName, country]
    );

    if (secondCheck.rows.length > 0) {
      const dbDest = secondCheck.rows[0];
      return res.json({
        id: dbDest.id,
        city_name: dbDest.city_name,
        country: dbDest.country,
        latitude: parseFloat(dbDest.latitude),
        longitude: parseFloat(dbDest.longitude),
        description: dbDest.description,
        image_url: null,
      });
    }

    // Insert the new destination into database
    const insertRes = await query(
      `INSERT INTO destinations (city_name, country, latitude, longitude, description) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [cityName, country, lat, lon, resolved.description]
    );

    const newDest = insertRes.rows[0];

    res.json({
      id: newDest.id,
      city_name: newDest.city_name,
      country: newDest.country,
      latitude: parseFloat(newDest.latitude),
      longitude: parseFloat(newDest.longitude),
      description: newDest.description,
      image_url: null,
    });
  } catch (err) {
    console.error('Destination search error:', err.message);
    res.status(500).json({ message: 'Error occurred during geocoding search' });
  }
}

function getMostFrequent(arr) {
  if (!arr || arr.length === 0) return null;
  const counts = {};
  let maxCount = 0;
  let maxItem = arr[0];
  arr.forEach((item) => {
    counts[item] = (counts[item] || 0) + 1;
    if (counts[item] > maxCount) {
      maxCount = counts[item];
      maxItem = item;
    }
  });
  return maxItem;
}

// GET /api/destinations/weather?lat=xxx&lon=yyy
// GET /api/destinations/weather?lat=xxx&lon=yyy
async function getWeatherForecast(req, res) {
  const { lat, lon, date: queryDate } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ message: 'Latitude and longitude are required' });
  }

  console.log('Bypassing external weather websites. Generating mock weather forecast locally...');
  
  let baseDate = new Date();
  if (queryDate) {
    const parsedDate = new Date(queryDate);
    if (!isNaN(parsedDate.getTime())) {
      baseDate = parsedDate;
    }
  }

  const mockForecast = Array.from({ length: 7 }).map((_, idx) => {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + idx);
    return {
      date: date.toISOString().split('T')[0],
      tempMax: 24 + Math.floor(Math.random() * 6),
      tempMin: 15 + Math.floor(Math.random() * 5),
      condition: idx % 3 === 0 ? 'Clear Sky' : idx % 3 === 1 ? 'Partly Cloudy' : 'Moderate Rain',
      icon: idx % 3 === 0 ? 'Sun' : idx % 3 === 1 ? 'CloudSun' : 'CloudRain',
    };
  });
  res.json(mockForecast);
}

// GET /api/destinations
async function getDestinations(req, res) {
  try {
    const result = await query('SELECT * FROM destinations ORDER BY city_name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('Get destinations error:', err);
    res.status(500).json({ message: 'Database error fetching destinations' });
  }
}

// POST /api/destinations
async function createDestination(req, res) {
  const { city_name, country, latitude, longitude, description } = req.body;

  if (!city_name || !country || !latitude || !longitude) {
    return res.status(400).json({ message: 'City name, country, latitude, and longitude are required' });
  }

  try {
    const result = await query(
      `INSERT INTO destinations (city_name, country, latitude, longitude, description)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (city_name, country) 
       DO UPDATE SET 
         latitude = EXCLUDED.latitude, 
         longitude = EXCLUDED.longitude, 
         description = EXCLUDED.description
       RETURNING *`,
      [city_name.trim(), country.trim(), parseFloat(latitude), parseFloat(longitude), description || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create destination error:', err);
    res.status(500).json({ message: 'Database error creating destination' });
  }
}

// GET /api/destinations/:id/attractions
async function getAttractionsByDestination(req, res) {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM attractions WHERE destination_id = $1 ORDER BY name ASC', [id]);
    res.json(result.rows);
  } catch (err) {
    console.error('Get attractions error:', err);
    res.status(500).json({ message: 'Database error fetching attractions' });
  }
}

// POST /api/destinations/:id/attractions
async function createAttraction(req, res) {
  const { id } = req.params;
  const { name, category, description, latitude, longitude, rating, estimated_duration, average_cost } = req.body;

  if (!name || !category || !latitude || !longitude) {
    return res.status(400).json({ message: 'Name, category, latitude, and longitude are required' });
  }

  try {
    const result = await query(
      `INSERT INTO attractions (destination_id, name, category, description, latitude, longitude, rating, estimated_duration, average_cost)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        id,
        name.trim(),
        category.trim(),
        description || '',
        parseFloat(latitude),
        parseFloat(longitude),
        rating ? parseFloat(rating) : 4.0,
        estimated_duration ? parseFloat(estimated_duration) : 2.0,
        average_cost ? parseFloat(average_cost) : 0.0
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create attraction error:', err);
    res.status(500).json({ message: 'Database error creating attraction' });
  }
}

// DELETE /api/destinations/:id/attractions/:attrId
async function deleteAttraction(req, res) {
  const { attrId } = req.params;
  try {
    const result = await query('DELETE FROM attractions WHERE id = $1 RETURNING *', [attrId]);
    res.json({ message: 'Attraction deleted successfully', attraction: result.rows[0] });
  } catch (err) {
    console.error('Delete attraction error:', err);
    res.status(500).json({ message: 'Database error deleting attraction' });
  }
}

// DELETE /api/destinations/:id
async function deleteDestination(req, res) {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM destinations WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Destination not found' });
    }
    res.json({ message: 'Destination deleted successfully', destination: result.rows[0] });
  } catch (err) {
    console.error('Delete destination error:', err);
    res.status(500).json({ message: 'Database error deleting destination' });
  }
}

module.exports = {
  searchDestination,
  getWeatherForecast,
  getDestinations,
  createDestination,
  deleteDestination,
  getAttractionsByDestination,
  createAttraction,
  deleteAttraction,
};

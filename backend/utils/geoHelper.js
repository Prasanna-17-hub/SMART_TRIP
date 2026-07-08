const popularCities = {
  'paris': { cityName: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522 },
  'new york': { cityName: 'New York City', country: 'United States', lat: 40.7128, lon: -74.0060 },
  'new york city': { cityName: 'New York City', country: 'United States', lat: 40.7128, lon: -74.0060 },
  'tokyo': { cityName: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503 },
  'london': { cityName: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 },
  'rome': { cityName: 'Rome', country: 'Italy', lat: 41.9028, lon: 12.4964 },
  'sydney': { cityName: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093 },
  'cairo': { cityName: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357 },
  'rio de janeiro': { cityName: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729 },
  'bangkok': { cityName: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018 },
  'cape town': { cityName: 'Cape Town', country: 'South Africa', lat: -33.9249, lon: 18.4241 }
};

function resolveLocalDestination(inputName) {
  if (!inputName || typeof inputName !== 'string') {
    return {
      cityName: 'Unknown City',
      country: 'Worldwide',
      lat: 0.0,
      lon: 0.0,
      description: 'A quiet, unexplored location.'
    };
  }

  const cleanInput = inputName.trim();
  const parts = cleanInput.split(',').map(p => p.trim());
  const primary = parts[0];
  const secondary = parts.length > 1 ? parts[parts.length - 1] : 'Worldwide';
  
  const key = primary.toLowerCase();
  
  if (popularCities[key]) {
    return {
      cityName: popularCities[key].cityName,
      country: popularCities[key].country,
      lat: popularCities[key].lat,
      lon: popularCities[key].lon,
      description: `Welcome to ${popularCities[key].cityName}, a globally famous destination known for its stunning architecture, local culture, and history.`
    };
  }
  
  // Fallback for custom cities (capitalized)
  const cityName = primary.charAt(0).toUpperCase() + primary.slice(1);
  const country = secondary.charAt(0).toUpperCase() + secondary.slice(1);
  
  // Deterministic pseudo-random lat/lon based on city name hash
  let hash = 0;
  for (let i = 0; i < cityName.length; i++) {
    hash = cityName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const lat = 10 + (Math.abs(hash % 40));
  const lon = -10 + (Math.abs((hash >> 3) % 100));
  
  return {
    cityName,
    country,
    lat,
    lon,
    description: `${cityName} is a wonderful destination in ${country} filled with beautiful sights and rich local history.`
  };
}

module.exports = {
  resolveLocalDestination,
  popularCities
};

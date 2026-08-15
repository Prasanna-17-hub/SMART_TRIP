// Client-Side Standalone Trip & Itinerary Engine with LocalStorage Persistence

const SAMPLE_TRIPS = [
  {
    id: 'trip-kyoto-01',
    destination: 'Kyoto, Japan',
    budget: 120000,
    duration: 5,
    travel_style: 'Standard',
    companion_type: 'Couple',
    total_cost: 98500,
    start_date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    user_email: 'alex.rivera@smarttrip.com',
    user_name: 'Alex Rivera',
    itinerary: [
      {
        day: 1,
        schedule: [
          {
            id: 'k1',
            name: 'Fushimi Inari Shrine',
            category: 'Temples & Shrines',
            description: 'Wander through thousands of vermilion torii gates winding up Mount Inari.',
            latitude: 34.9671,
            longitude: 135.7727,
            time_slot: '09:00 AM - 11:30 AM',
            duration: 2.5,
            cost: 0,
            rating: 4.9,
            distance_from_prev_km: 0
          },
          {
            id: 'k2',
            name: 'Gion Geisha District Lunch Break',
            category: 'Dining & Break',
            description: 'Enjoy traditional Kaiseki lunch and tea in historic wooden machiya townhouses.',
            latitude: 35.0037,
            longitude: 135.7772,
            time_slot: '12:30 PM - 02:00 PM',
            duration: 1.5,
            cost: 2500,
            rating: 4.7,
            is_break: true,
            distance_from_prev_km: 4.2
          },
          {
            id: 'k3',
            name: 'Kiyomizu-dera Temple',
            category: 'Historical Places',
            description: 'Iconic UNESCO wooden temple offering panoramic sunset views over Kyoto city.',
            latitude: 34.9949,
            longitude: 135.7850,
            time_slot: '02:30 PM - 05:00 PM',
            duration: 2.5,
            cost: 400,
            rating: 4.8,
            distance_from_prev_km: 1.8
          }
        ]
      },
      {
        day: 2,
        schedule: [
          {
            id: 'k4',
            name: 'Arashiyama Bamboo Grove',
            category: 'Parks & Nature',
            description: 'Stroll through towering green bamboo stalks whispering in the morning mountain breeze.',
            latitude: 35.0170,
            longitude: 135.6713,
            time_slot: '08:30 AM - 11:00 AM',
            duration: 2.5,
            cost: 0,
            rating: 4.8,
            distance_from_prev_km: 11.5
          },
          {
            id: 'k5',
            name: 'Tenryu-ji Zen Temple',
            category: 'Temples & Shrines',
            description: 'Explore world-renowned 14th century Zen landscape gardens with pond reflections.',
            latitude: 35.0158,
            longitude: 135.6777,
            time_slot: '11:15 AM - 01:00 PM',
            duration: 1.75,
            cost: 600,
            rating: 4.7,
            distance_from_prev_km: 0.6
          },
          {
            id: 'k6',
            name: 'Kinkaku-ji (Golden Pavilion)',
            category: 'Historical Places',
            description: 'Marvel at the top two floors completely covered in pure gold leaf over Mirror Pond.',
            latitude: 35.0394,
            longitude: 135.7292,
            time_slot: '02:30 PM - 04:30 PM',
            duration: 2.0,
            cost: 500,
            rating: 4.9,
            distance_from_prev_km: 5.4
          }
        ]
      }
    ]
  },
  {
    id: 'trip-paris-02',
    destination: 'Paris, France',
    budget: 150000,
    duration: 4,
    travel_style: 'Luxury',
    companion_type: 'Couple',
    total_cost: 135000,
    start_date: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    user_email: 'sophia.chen@example.com',
    user_name: 'Sophia Chen',
    itinerary: [
      {
        day: 1,
        schedule: [
          {
            id: 'p1',
            name: 'Eiffel Tower Summit',
            category: 'Landmarks',
            description: 'Ascend to the top for panoramic views across Champ de Mars and Seine river.',
            latitude: 48.8584,
            longitude: 2.2945,
            time_slot: '09:30 AM - 12:30 PM',
            duration: 3.0,
            cost: 2800,
            rating: 4.8,
            distance_from_prev_km: 0
          },
          {
            id: 'p2',
            name: 'Musée du Louvre',
            category: 'Museums',
            description: 'Discover world treasures including Mona Lisa, Venus de Milo, and Winged Victory.',
            latitude: 48.8606,
            longitude: 2.3376,
            time_slot: '03:00 PM - 06:30 PM',
            duration: 3.5,
            cost: 2200,
            rating: 4.9,
            distance_from_prev_km: 2.9
          }
        ]
      }
    ]
  },
  {
    id: 'trip-swiss-03',
    destination: 'Zermatt, Switzerland',
    budget: 200000,
    duration: 6,
    travel_style: 'Luxury',
    companion_type: 'Friends',
    total_cost: 184000,
    start_date: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    user_email: 'marcus.vance@example.com',
    user_name: 'Marcus Vance',
    itinerary: [
      {
        day: 1,
        schedule: [
          {
            id: 's1',
            name: 'Matterhorn Glacier Paradise',
            category: 'Adventure Spots',
            description: 'Europe\'s highest cable car station offering year-round alpine ice palace views.',
            latitude: 45.9383,
            longitude: 7.7297,
            time_slot: '09:00 AM - 01:00 PM',
            duration: 4.0,
            cost: 9500,
            rating: 4.9,
            distance_from_prev_km: 0
          }
        ]
      }
    ]
  }
];

export function initLocalStorage() {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem('smarttrip_user_trips')) {
    localStorage.setItem('smarttrip_user_trips', JSON.stringify(SAMPLE_TRIPS));
  }
  
  if (!localStorage.getItem('smarttrip_admin_user')) {
    const adminUser = {
      id: 'admin_root_001',
      name: 'System Admin Vault',
      email: 'admin17@gmail.com',
      role: 'admin',
      profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      created_at: new Date().toISOString()
    };
    localStorage.setItem('smarttrip_admin_user', JSON.stringify(adminUser));
  }
}

export function getLocalTrips(search = '', styleFilter = '') {
  initLocalStorage();
  let trips = JSON.parse(localStorage.getItem('smarttrip_user_trips') || '[]');
  
  if (search.trim()) {
    const query = search.toLowerCase().trim();
    trips = trips.filter(t => t.destination.toLowerCase().includes(query));
  }
  
  if (styleFilter) {
    trips = trips.filter(t => t.travel_style.toLowerCase() === styleFilter.toLowerCase());
  }
  
  return trips;
}

export function getLocalTripById(id) {
  initLocalStorage();
  const trips = JSON.parse(localStorage.getItem('smarttrip_user_trips') || '[]');
  return trips.find(t => t.id === id || String(t.id) === String(id));
}

export function saveLocalTrip(tripData) {
  initLocalStorage();
  const trips = JSON.parse(localStorage.getItem('smarttrip_user_trips') || '[]');
  
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const newTrip = {
    ...tripData,
    id: `trip-local-${Date.now()}`,
    created_at: new Date().toISOString(),
    user_email: currentUser.email || 'alex.rivera@smarttrip.com',
    user_name: currentUser.name || 'Alex Rivera',
    isUnsaved: false
  };
  
  const updatedTrips = [newTrip, ...trips];
  localStorage.setItem('smarttrip_user_trips', JSON.stringify(updatedTrips));
  return newTrip;
}

export function updateLocalTrip(id, updatedFields) {
  initLocalStorage();
  const trips = JSON.parse(localStorage.getItem('smarttrip_user_trips') || '[]');
  const index = trips.findIndex(t => t.id === id || String(t.id) === String(id));
  if (index === -1) throw new Error('Trip not found');
  
  trips[index] = {
    ...trips[index],
    ...updatedFields,
    updated_at: new Date().toISOString()
  };
  
  localStorage.setItem('smarttrip_user_trips', JSON.stringify(trips));
  return trips[index];
}

export function duplicateLocalTrip(id) {
  initLocalStorage();
  const trips = JSON.parse(localStorage.getItem('smarttrip_user_trips') || '[]');
  const target = trips.find(t => t.id === id || String(t.id) === String(id));
  if (!target) throw new Error('Trip not found');
  
  const copy = {
    ...target,
    id: `trip-local-${Date.now()}`,
    destination: `${target.destination} (Copy)`,
    created_at: new Date().toISOString()
  };
  
  const updated = [copy, ...trips];
  localStorage.setItem('smarttrip_user_trips', JSON.stringify(updated));
  return copy;
}

export function deleteLocalTrip(id) {
  initLocalStorage();
  const trips = JSON.parse(localStorage.getItem('smarttrip_user_trips') || '[]');
  const updated = trips.filter(t => t.id !== id && String(t.id) !== String(id));
  localStorage.setItem('smarttrip_user_trips', JSON.stringify(updated));
}

// Secret Admin Gateway Login Verification
export function secretAdminLogin(email, password) {
  initLocalStorage();
  const trimmedEmail = (email || '').trim().toLowerCase();
  if (trimmedEmail === 'admin17@gmail.com' && password === 'admin@1714') {
    const adminUser = {
      id: 'admin_root_001',
      name: 'System Administrator',
      email: 'admin17@gmail.com',
      role: 'admin',
      profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      created_at: new Date().toISOString()
    };
    localStorage.setItem('user', JSON.stringify(adminUser));
    localStorage.setItem('accessToken', 'secret_admin_gateway_token');
    return { success: true, user: adminUser };
  } else {
    return { success: false, message: 'Invalid Administrator Credentials.' };
  }
}

export function generateLocalWeatherForecast(lat = 35.0, lon = 135.0, startDateStr = null) {
  const baseDate = startDateStr ? new Date(startDateStr) : new Date();
  const conditions = [
    { cond: 'Sunny & Clear', icon: 'Sun', tempMax: 26, tempMin: 18 },
    { cond: 'Partly Cloudy', icon: 'CloudSun', tempMax: 24, tempMin: 16 },
    { cond: 'Overcast Sky', icon: 'Cloud', tempMax: 22, tempMin: 15 },
    { cond: 'Light Showers', icon: 'CloudDrizzle', tempMax: 20, tempMin: 14 },
    { cond: 'Pleasant Breeze', icon: 'CloudSun', tempMax: 25, tempMin: 17 },
    { cond: 'Clear Sky', icon: 'Sun', tempMax: 27, tempMin: 19 },
    { cond: 'Passing Clouds', icon: 'CloudSun', tempMax: 23, tempMin: 16 }
  ];

  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + i);
    const condObj = conditions[i % conditions.length];
    
    return {
      date: d.toISOString().split('T')[0],
      tempMax: condObj.tempMax + Math.floor(Math.sin(i) * 3),
      tempMin: condObj.tempMin + Math.floor(Math.cos(i) * 2),
      condition: condObj.cond,
      icon: condObj.icon
    };
  });
}

export function generateSmartItinerary({ destination, budget, duration, travel_style, companion_type, start_date }) {
  const destName = destination.trim() || 'Kyoto';
  
  const cityCoordsMap = {
    'kyoto': { lat: 35.0116, lon: 135.7681, country: 'Japan' },
    'tokyo': { lat: 35.6762, lon: 139.6503, country: 'Japan' },
    'paris': { lat: 48.8566, lon: 2.3522, country: 'France' },
    'london': { lat: 51.5074, lon: -0.1278, country: 'United Kingdom' },
    'cairo': { lat: 30.0444, lon: 31.2357, country: 'Egypt' },
    'new york': { lat: 40.7128, lon: -74.0060, country: 'USA' },
    'rome': { lat: 41.9028, lon: 12.4964, country: 'Italy' },
    'sydney': { lat: -33.8688, lon: 151.2093, country: 'Australia' },
    'bali': { lat: -8.4095, lon: 115.1889, country: 'Indonesia' },
    'dubai': { lat: 25.2048, lon: 55.2708, country: 'UAE' },
    'goa': { lat: 15.2993, lon: 74.1240, country: 'India' },
    'jaipur': { lat: 26.9124, lon: 75.7873, country: 'India' }
  };
  
  const key = destName.toLowerCase().split(',')[0].trim();
  const matched = cityCoordsMap[key] || { lat: 48.8566, lon: 2.3522, country: 'Worldwide' };
  
  const daysNum = Math.max(1, parseInt(duration) || 3);
  const totalBudget = parseFloat(budget) || 50000;
  
  const companionMultipliers = { 'Solo': 1.0, 'Couple': 1.8, 'Friends': 2.5, 'Family': 3.0 };
  const mult = companionMultipliers[companion_type] || 1.0;
  
  const dailyHotelCost = (travel_style === 'Luxury' ? 18000 : travel_style === 'Standard' ? 7500 : 3200) * mult;
  const dailyFoodCost = (travel_style === 'Luxury' ? 6000 : travel_style === 'Standard' ? 2500 : 1200) * mult;
  const dailyTransitCost = (travel_style === 'Luxury' ? 3500 : travel_style === 'Standard' ? 1200 : 500) * mult;
  
  const attractionsTemplates = [
    { name: `Central Heritage Square in ${destName}`, category: 'Historical Places', desc: 'Historic town center with stunning architecture and local artisan markets.', offsetLat: 0.005, offsetLon: 0.006, cost: 500 },
    { name: `Grand Promenade & Botanical Gardens`, category: 'Parks & Nature', desc: 'Serene walking trails surrounded by rare flora, water fountains, and sculptures.', offsetLat: -0.008, offsetLon: 0.004, cost: 0 },
    { name: `Culinary Bistro & Tasting Experience`, category: 'Dining & Break', desc: 'Relish authentic regional cuisine prepared by acclaimed local chefs.', offsetLat: 0.002, offsetLon: -0.005, cost: 1800, is_break: true },
    { name: `National Museum of Fine Arts`, category: 'Museums', desc: 'Explore world-renowned exhibitions, medieval masterpieces, and modern installations.', offsetLat: 0.012, offsetLon: 0.009, cost: 1200 },
    { name: `Panoramic Sunset Observatory`, category: 'Landmarks', desc: 'Breathtaking 360-degree views over the entire horizon as twilight falls.', offsetLat: -0.004, offsetLon: -0.011, cost: 800 },
    { name: `Historic Old Town Night Walk`, category: 'Local Attractions', desc: 'Atmospheric evening stroll through illuminated cobble lanes and lively cafes.', offsetLat: 0.007, offsetLon: -0.003, cost: 0 }
  ];

  const itinerary = [];
  let accumulatedAttractionCosts = 0;

  for (let d = 1; d <= daysNum; d++) {
    const daySchedule = [];
    const tCount = 3;
    
    for (let i = 0; i < tCount; i++) {
      const templateIdx = ((d - 1) * tCount + i) % attractionsTemplates.length;
      const t = attractionsTemplates[templateIdx];
      
      const lat = matched.lat + t.offsetLat + (Math.sin(d + i) * 0.004);
      const lon = matched.lon + t.offsetLon + (Math.cos(d + i) * 0.004);
      const costVal = t.is_break ? 0 : Math.round(t.cost * mult);
      accumulatedAttractionCosts += costVal;

      daySchedule.push({
        id: `gen-${d}-${i}-${Date.now()}`,
        name: t.name,
        category: t.category,
        description: t.desc,
        latitude: parseFloat(lat.toFixed(4)),
        longitude: parseFloat(lon.toFixed(4)),
        time_slot: i === 0 ? '09:30 AM - 12:00 PM' : i === 1 ? '12:30 PM - 02:00 PM' : '02:30 PM - 05:30 PM',
        duration: i === 1 ? 1.5 : 2.5,
        cost: costVal,
        rating: (4.5 + (i * 0.2) % 0.5).toFixed(1),
        is_break: t.is_break || false,
        distance_from_prev_km: i === 0 ? 0 : parseFloat((1.2 + i * 1.5).toFixed(1))
      });
    }

    itinerary.push({
      day: d,
      schedule: daySchedule
    });
  }

  const estimatedTotalCost = Math.round(
    (dailyHotelCost * Math.max(1, daysNum - 1)) +
    (dailyFoodCost * daysNum) +
    (dailyTransitCost * daysNum) +
    accumulatedAttractionCosts
  );

  return {
    destination: `${destName}, ${matched.country}`,
    budget: totalBudget,
    duration: daysNum,
    travel_style,
    companion_type,
    total_cost: estimatedTotalCost,
    start_date: start_date || new Date().toISOString().split('T')[0],
    cost_breakdown: {
      accommodation: Math.round(dailyHotelCost * Math.max(1, daysNum - 1)),
      food: Math.round(dailyFoodCost * daysNum),
      transportation: Math.round(dailyTransitCost * daysNum),
      attractions: accumulatedAttractionCosts,
      total: estimatedTotalCost,
      remaining: totalBudget - estimatedTotalCost
    },
    itinerary
  };
}

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== Starting SmartTrip API Endpoints Smoke Test ===');
  
  const testEmail = `smoke_${Date.now()}@smarttrip.com`;
  const testPassword = 'testpassword123';
  const testName = 'Smoke Tester User';
  
  let accessToken = '';
  let refreshToken = '';
  let generatedItinerary = null;
  let savedTripId = null;

  try {
    // 1. Health Check
    console.log('\n[TEST 1] Testing Health Check endpoint...');
    const health = await axios.get(`${BASE_URL}/health`);
    console.log('✓ Health Check Response:', health.data.message, `(DB: ${health.data.dbConnection})`);

    // 2. User Registration
    console.log('\n[TEST 2] Testing User Registration...');
    const regRes = await axios.post(`${BASE_URL}/auth/register`, {
      name: testName,
      email: testEmail,
      password: testPassword
    });
    console.log('✓ Registration successful! User ID:', regRes.data.user.id);
    accessToken = regRes.data.accessToken;
    refreshToken = regRes.data.refreshToken;

    const headers = { Authorization: `Bearer ${accessToken}` };

    // 3. User Login
    console.log('\n[TEST 3] Testing Standard Login...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: testEmail,
      password: testPassword
    });
    console.log('✓ Login successful! Welcome:', loginRes.data.user.name);

    // 4. Token Refresh
    console.log('\n[TEST 4] Testing Token Refresh...');
    const refreshRes = await axios.post(`${BASE_URL}/auth/refresh`, {
      refreshToken: refreshToken
    });
    console.log('✓ Token Refresh successful! New Access Token received.');
    // Update headers with new token
    headers.Authorization = `Bearer ${refreshRes.data.accessToken}`;

    // 5. Destination Search (Geocode & Wiki)
    console.log('\n[TEST 5] Testing Destination Search for "Tokyo"...');
    const destRes = await axios.get(`${BASE_URL}/destinations/search?q=Tokyo`, { headers });
    console.log('✓ Geocoding Confirmed:', destRes.data.city_name, `, ${destRes.data.country}`);
    console.log('  Coordinates:', destRes.data.latitude, ',', destRes.data.longitude);
    console.log('  Description extract:', destRes.data.description.substring(0, 100) + '...');

    // 6. Itinerary Generation
    console.log('\n[TEST 6] Testing Intelligent Itinerary Generation (4 Days, $800)...');
    const genRes = await axios.post(`${BASE_URL}/trips/generate`, {
      destination: 'Tokyo',
      budget: 800,
      duration: 4,
      travel_style: 'Standard',
      companion_type: 'Solo'
    }, { headers });
    
    generatedItinerary = genRes.data;
    console.log('✓ Itinerary generated successfully!');
    console.log('  Destination Resolved:', generatedItinerary.destination.city_name);
    console.log('  Cost Breakdown:', JSON.stringify(generatedItinerary.cost_breakdown));
    console.log(`  Days planned: ${generatedItinerary.itinerary.length}`);

    // 7. Save Trip
    console.log('\n[TEST 7] Testing Save Trip...');
    const saveRes = await axios.post(`${BASE_URL}/trips`, {
      destination: `${generatedItinerary.destination.city_name}, ${generatedItinerary.destination.country}`,
      budget: generatedItinerary.budget,
      duration: generatedItinerary.duration,
      travel_style: generatedItinerary.travel_style,
      companion_type: generatedItinerary.companion_type,
      itinerary: generatedItinerary.itinerary,
      total_cost: generatedItinerary.cost_breakdown.total
    }, { headers });
    
    savedTripId = saveRes.data.trip.id;
    console.log('✓ Trip saved successfully! Saved Trip ID:', savedTripId);

    // 8. List User Trips
    console.log('\n[TEST 8] Testing List User Trips...');
    const listRes = await axios.get(`${BASE_URL}/trips`, { headers });
    console.log(`✓ List retrieved! Saved trips count: ${listRes.data.length}`);
    console.log(`  First trip in list: "${listRes.data[0].destination}"`);

    // 9. Clean up Database (Delete test user via profile self-deletion)
    console.log('\n[CLEANUP] Deleting tester account via profile self-deletion...');
    const delUserRes = await axios.delete(`${BASE_URL}/auth/profile`, { headers });
    console.log(`✓ Cleaner Complete! Successfully deleted test user: "${delUserRes.data.user.email}"`);

    console.log('\n==================================================');
    console.log('🎉 ALL SMOKE TESTS COMPLETED SUCCESSFULLY! 🎉');
    console.log('==================================================');

  } catch (error) {
    console.error('\n❌ TEST FAILED with error:');
    if (error.response) {
      console.error(`  Status: ${error.response.status}`);
      console.error('  Data:', error.response.data);
    } else {
      console.error(`  Message: ${error.message}`);
    }
    process.exit(1);
  }
}

runTests();

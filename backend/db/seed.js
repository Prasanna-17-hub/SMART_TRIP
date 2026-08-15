const fs = require('fs');
const path = require('path');
const { query } = require('./index');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('Starting database seeding...');
  
  try {
    // 1. Run init.sql schema
    const schemaPath = path.join(__dirname, 'init.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await query(schemaSql);
    console.log('✓ Database schema created successfully.');

    // 2. Create or update default Admin User in PostgreSQL Database
    const usersToSeed = [
      { name: 'Administrator', email: 'admin17@gmail.com', password: 'admin@1714', role: 'admin' }
    ];

    const userIds = {};

    for (const u of usersToSeed) {
      const existing = await query('SELECT id FROM users WHERE email = $1', [u.email]);
      const hashedPassword = await bcrypt.hash(u.password, 10);
      if (existing.rows.length === 0) {
        const res = await query(
          'INSERT INTO users (name, email, password, role, profile_image) VALUES ($1, $2, $3, $4, $5) RETURNING id',
          [u.name, u.email, hashedPassword, u.role, u.profile_image || null]
        );
        userIds[u.email] = res.rows[0].id;
        console.log(`✓ Saved admin account (${u.email} / ${u.password}) to database.`);
      } else {
        userIds[u.email] = existing.rows[0].id;
        await query(
          'UPDATE users SET password = $1, role = $2, name = $3 WHERE email = $4',
          [hashedPassword, u.role, u.name, u.email]
        );
        console.log(`✓ Updated admin account (${u.email}) credentials in database.`);
      }
    }


    // 3. Seed Destinations & Attractions
    const destinationsData = [
      {
        city_name: 'Paris',
        country: 'France',
        latitude: 48.8566,
        longitude: 2.3522,
        description: 'The City of Light, famous for its romance, fashion, art, gastronomy, and architectural landmarks.',
        attractions: [
          { name: 'Eiffel Tower', category: 'Historical Places', description: 'Iconic 19th-century iron tower designed by Gustave Eiffel, offering panoramic views of Paris.', latitude: 48.8584, longitude: 2.2945, rating: 4.8, estimated_duration: 2.5, average_cost: 28.00 },
          { name: 'Louvre Museum', category: 'Museums', description: 'The world\'s largest art museum, home to the Mona Lisa and thousands of historical treasures.', latitude: 48.8606, longitude: 2.3376, rating: 4.7, estimated_duration: 4.0, average_cost: 19.00 },
          { name: 'Jardin du Luxembourg', category: 'Parks', description: 'Beautiful 17th-century public gardens featuring lawns, fountains, statues, and tree-lined promenades.', latitude: 48.8462, longitude: 2.3371, rating: 4.6, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Notre-Dame Cathedral', category: 'Historical Places', description: 'Famed Gothic cathedral featuring flying buttresses, stained glass, and historic bells.', latitude: 48.8530, longitude: 2.3499, rating: 4.7, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Sacré-Cœur Basilica', category: 'Temples', description: 'White-domed hilltop basilica in Montmartre, offering gorgeous views and beautiful mosaics.', latitude: 48.8867, longitude: 2.3431, rating: 4.6, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Champs-Élysées & Arc de Triomphe', category: 'Shopping Areas', description: 'Grand avenue lined with luxury shops, cafés, ending at the iconic triumphal arch monument.', latitude: 48.8738, longitude: 2.2950, rating: 4.5, estimated_duration: 2.0, average_cost: 14.00 },
          { name: 'Seine River Cruise', category: 'Local Attractions', description: 'Scenic boat cruise along the River Seine passing historic bridges and monuments.', latitude: 48.8618, longitude: 2.3289, rating: 4.5, estimated_duration: 1.5, average_cost: 17.00 },
          { name: 'Disneyland Paris', category: 'Adventure Spots', description: 'Magical theme park featuring classic rides, character meets, and parades just outside the city.', latitude: 48.8722, longitude: 2.7758, rating: 4.6, estimated_duration: 8.0, average_cost: 85.00 }
        ]
      },
      {
        city_name: 'New York City',
        country: 'United States',
        latitude: 40.7128,
        longitude: -74.0060,
        description: 'The Big Apple, featuring soaring skyscrapers, Broadway shows, Central Park, and diverse culture.',
        attractions: [
          { name: 'Statue of Liberty & Ellis Island', category: 'Historical Places', description: 'Famous colossal sculpture on Liberty Island, symbolizing freedom and democracy.', latitude: 40.6892, longitude: -74.0445, rating: 4.7, estimated_duration: 3.5, average_cost: 25.00 },
          { name: 'Central Park', category: 'Parks', description: 'Huge urban park featuring trails, lakes, zoos, a theater, and beautiful open meadows.', latitude: 40.7829, longitude: -73.9654, rating: 4.8, estimated_duration: 2.5, average_cost: 0.00 },
          { name: 'Metropolitan Museum of Art', category: 'Museums', description: 'Massive world-class museum housing over 2 million works of art spanning 5,000 years.', latitude: 40.7794, longitude: -73.9632, rating: 4.8, estimated_duration: 3.5, average_cost: 25.00 },
          { name: 'Empire State Building', category: 'Local Attractions', description: 'Art Deco skyscraper with 86th and 102nd-floor observation decks looking out across the city.', latitude: 40.7484, longitude: -73.9857, rating: 4.6, estimated_duration: 2.0, average_cost: 44.00 },
          { name: 'Times Square & Broadway', category: 'Shopping Areas', description: 'Brightly lit commercial intersection and hub of the Broadway theater district.', latitude: 40.7580, longitude: -73.9855, rating: 4.4, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Bondi-style Coney Island Beach', category: 'Beaches', description: 'Classic public beach with an old-school amusement park, boardwalk, and local eateries.', latitude: 40.5755, longitude: -73.9707, rating: 4.2, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'St. Patrick\'s Cathedral', category: 'Temples', description: 'Beautiful Neo-Gothic style Roman Catholic cathedral in Midtown Manhattan.', latitude: 40.7584, longitude: -73.9760, rating: 4.6, estimated_duration: 1.0, average_cost: 0.00 },
          { name: 'Edge Observation Deck', category: 'Adventure Spots', description: 'The highest outdoor sky deck in the Western Hemisphere, suspended mid-air at Hudson Yards.', latitude: 40.7538, longitude: -74.0022, rating: 4.7, estimated_duration: 1.5, average_cost: 40.00 }
        ]
      },
      {
        city_name: 'Tokyo',
        country: 'Japan',
        latitude: 35.6762,
        longitude: 139.6503,
        description: 'An ultra-modern metropolis blending neon-lit skyscrapers with ancient temples and beautiful gardens.',
        attractions: [
          { name: 'Senso-ji Temple', category: 'Temples', description: 'Tokyo\'s oldest and most iconic Buddhist temple located in the historic Asakusa district.', latitude: 35.7148, longitude: 139.7967, rating: 4.7, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Tokyo Skytree', category: 'Local Attractions', description: 'The tallest structure in Japan, featuring futuristic observation decks and a massive shopping mall.', latitude: 35.7101, longitude: 139.8107, rating: 4.6, estimated_duration: 2.0, average_cost: 22.00 },
          { name: 'Shinjuku Gyoen National Garden', category: 'Parks', description: 'Scenic park combining Japanese traditional, English Landscape, and French Formal gardens.', latitude: 35.6852, longitude: 139.7101, rating: 4.7, estimated_duration: 2.0, average_cost: 4.00 },
          { name: 'Tokyo National Museum', category: 'Museums', description: 'The oldest national museum in Japan, displaying a huge collection of national art and antiquities.', latitude: 35.7188, longitude: 139.7765, rating: 4.5, estimated_duration: 2.5, average_cost: 8.00 },
          { name: 'Imperial Palace East Gardens', category: 'Historical Places', description: 'Historic ruins of Edo Castle\'s innermost defense walls surrounded by beautiful landscaping.', latitude: 35.6858, longitude: 139.7580, rating: 4.4, estimated_duration: 2.0, average_cost: 0.00 },
          { name: 'Shibuya Crossing & Shopping', category: 'Shopping Areas', description: 'The world\'s busiest pedestrian intersection surrounded by high-tech billboards and trendy shops.', latitude: 35.6595, longitude: 139.7006, rating: 4.5, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Tokyo DisneySea', category: 'Adventure Spots', description: 'A nautical-themed fantasy park unique to Japan, offering thrills and incredible detail.', latitude: 35.6268, longitude: 139.8851, rating: 4.8, estimated_duration: 8.0, average_cost: 75.00 },
          { name: 'Odaiba Seaside Park Beach', category: 'Beaches', description: 'Man-made beach in Tokyo Bay offering views of the Rainbow Bridge and city skyline.', latitude: 35.6293, longitude: 139.7758, rating: 4.2, estimated_duration: 2.0, average_cost: 0.00 }
        ]
      },
      {
        city_name: 'London',
        country: 'United Kingdom',
        latitude: 51.5074,
        longitude: -0.1278,
        description: 'A global capital rich in royal history, diverse neighborhoods, world-class theaters, and museums.',
        attractions: [
          { name: 'Palace of Westminster & Big Ben', category: 'Historical Places', description: 'The seat of the UK parliament and the iconic Neo-Gothic clock tower on the River Thames.', latitude: 51.4996, longitude: -0.1248, rating: 4.7, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'British Museum', category: 'Museums', description: 'Dedicated to human history, art, and culture, housing the Rosetta Stone and Parthenon Sculptures.', latitude: 51.5194, longitude: -0.1270, rating: 4.7, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Hyde Park', category: 'Parks', description: 'One of London\'s largest Royal Parks, famous for the Serpentine Lake and Speakers\' Corner.', latitude: 51.5073, longitude: -0.1657, rating: 4.6, estimated_duration: 2.0, average_cost: 0.00 },
          { name: 'London Eye', category: 'Local Attractions', description: 'A giant observation wheel on the South Bank, offering dramatic 360-degree views of the capital.', latitude: 51.5033, longitude: -0.1195, rating: 4.5, estimated_duration: 1.0, average_cost: 38.00 },
          { name: 'Westminster Abbey', category: 'Temples', description: 'Historical Gothic church where British monarchs are crowned and buried.', latitude: 51.4987, longitude: -0.1273, rating: 4.7, estimated_duration: 2.0, average_cost: 30.00 },
          { name: 'Oxford Street Shopping', category: 'Shopping Areas', description: 'Europe\'s busiest shopping street, packed with flagship fashion stores and boutiques.', latitude: 51.5150, longitude: -0.1420, rating: 4.3, estimated_duration: 2.5, average_cost: 0.00 },
          { name: 'Tower Bridge Exhibition', category: 'Local Attractions', description: 'Victorian-era suspension bridge with glass-floor walkways and engine room tours.', latitude: 51.5055, longitude: -0.0754, rating: 4.6, estimated_duration: 1.5, average_cost: 15.00 },
          { name: 'London Dungeon', category: 'Adventure Spots', description: 'An interactive walk-through experience recreating historic dark events of London.', latitude: 51.5028, longitude: -0.1191, rating: 4.4, estimated_duration: 2.0, average_cost: 35.00 }
        ]
      },
      {
        city_name: 'Rome',
        country: 'Italy',
        latitude: 41.9028,
        longitude: 12.4964,
        description: 'The Eternal City, home to nearly 3,000 years of globally influential art, architecture, and ruins.',
        attractions: [
          { name: 'Colosseum', category: 'Historical Places', description: 'The largest ancient amphitheater ever built, hosting gladiatorial contests and public spectacles.', latitude: 41.8902, longitude: 12.4922, rating: 4.8, estimated_duration: 2.5, average_cost: 18.00 },
          { name: 'Vatican Museums & Sistine Chapel', category: 'Museums', description: 'Enormous art museum containing masterpieces collected by Popes, including Michelangelo\'s frescoes.', latitude: 41.9065, longitude: 12.4548, rating: 4.7, estimated_duration: 4.0, average_cost: 20.00 },
          { name: 'Villa Borghese Gardens', category: 'Parks', description: 'Beautiful landscape gardens containing museum galleries, temple ruins, and walking paths.', latitude: 41.9131, longitude: 12.4862, rating: 4.6, estimated_duration: 2.0, average_cost: 0.00 },
          { name: 'Trevi Fountain', category: 'Local Attractions', description: 'Breathtaking Baroque fountain where tourists toss coins to ensure their return to Rome.', latitude: 41.9009, longitude: 12.4833, rating: 4.7, estimated_duration: 1.0, average_cost: 0.00 },
          { name: 'St. Peter\'s Basilica', category: 'Temples', description: 'Massive Renaissance church in the Vatican City, a holy site designed by Michelangelo.', latitude: 41.9022, longitude: 12.4539, rating: 4.8, estimated_duration: 2.5, average_cost: 0.00 },
          { name: 'Via del Corso', category: 'Shopping Areas', description: 'Historical main street through central Rome, lined with fashion brands and eateries.', latitude: 41.9048, longitude: 12.4788, rating: 4.3, estimated_duration: 2.0, average_cost: 0.00 },
          { name: 'Roman Forum', category: 'Historical Places', description: 'Ruined plaza at the center of ancient Rome, surrounded by remnants of government buildings.', latitude: 41.8922, longitude: 12.4860, rating: 4.7, estimated_duration: 2.0, average_cost: 18.00 },
          { name: 'Ostia Lido Beach', category: 'Beaches', description: 'Rome\'s local Tyrrhenian Sea beach, easily reachable by regional train for sunbathing.', latitude: 41.7289, longitude: 12.2783, rating: 4.0, estimated_duration: 3.0, average_cost: 0.00 }
        ]
      },
      {
        city_name: 'Sydney',
        country: 'Australia',
        latitude: -33.8688,
        longitude: 151.2093,
        description: 'Vibrant coastal city defined by the Sydney Opera House, beautiful beaches, and a bustling harbor.',
        attractions: [
          { name: 'Sydney Opera House', category: 'Historical Places', description: '20th-century architectural masterpiece with a sailing-ship design, hosting performing arts.', latitude: -33.8568, longitude: 151.2153, rating: 4.7, estimated_duration: 2.0, average_cost: 30.00 },
          { name: 'Sydney Harbour Bridge Climb', category: 'Adventure Spots', description: 'Thrilling climbing experience to the top of Sydney\'s iconic bridge for panoramic harbor views.', latitude: -33.8523, longitude: 151.2108, rating: 4.8, estimated_duration: 3.5, average_cost: 220.00 },
          { name: 'Bondi Beach', category: 'Beaches', description: 'World-famous public beach known for its strong surf, golden sands, and swimming pools.', latitude: -33.8915, longitude: 151.2767, rating: 4.6, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Royal Botanic Garden Sydney', category: 'Parks', description: 'Heritage-listed botanical gardens adjacent to the harbor, featuring native plants and walk paths.', latitude: -33.8642, longitude: 151.2178, rating: 4.6, estimated_duration: 2.0, average_cost: 0.00 },
          { name: 'Australian Museum', category: 'Museums', description: 'The oldest museum in Australia, focusing on natural history and anthropology.', latitude: -33.8742, longitude: 151.2132, rating: 4.4, estimated_duration: 2.0, average_cost: 15.00 },
          { name: 'Queen Victoria Building (QVB)', category: 'Shopping Areas', description: 'Elaborate Romanesque Revival style 19th-century shopping arcade housing premium brands.', latitude: -33.8719, longitude: 151.2067, rating: 4.5, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Taronga Zoo', category: 'Local Attractions', description: 'Lush harbor-side zoo showcasing native Australian wildlife and global species.', latitude: -33.8436, longitude: 151.2413, rating: 4.6, estimated_duration: 4.0, average_cost: 35.00 },
          { name: 'Sydney Tower Eye', category: 'Local Attractions', description: 'Golden observation tower standing 250m above the CBD, offering views across the region.', latitude: -33.8705, longitude: 151.2089, rating: 4.4, estimated_duration: 1.5, average_cost: 20.00 }
        ]
      },
      {
        city_name: 'Cairo',
        country: 'Egypt',
        latitude: 30.0444,
        longitude: 31.2357,
        description: 'Set on the Nile River, Cairo holds ancient history alongside bustling bazaars and grand mosques.',
        attractions: [
          { name: 'Giza Pyramids & Great Sphinx', category: 'Historical Places', description: 'The iconic ancient tombs of Pharaohs and the guardian Sphinx statue on the outskirts of Cairo.', latitude: 29.9792, longitude: 31.1342, rating: 4.8, estimated_duration: 4.0, average_cost: 15.00 },
          { name: 'The Museum of Egyptian Antiquities', category: 'Museums', description: 'Historic museum housing the world\'s largest collection of pharaonic treasures, including Tutankhamun.', latitude: 30.0478, longitude: 31.2336, rating: 4.6, estimated_duration: 3.0, average_cost: 12.00 },
          { name: 'Al-Azhar Park', category: 'Parks', description: 'Lush green public park offering spectacular views over historical Islamic Cairo and its minarets.', latitude: 30.0405, longitude: 31.2647, rating: 4.5, estimated_duration: 2.0, average_cost: 2.00 },
          { name: 'Mosque of Muhammad Ali', category: 'Temples', description: 'Grand alabaster mosque located inside the Saladin Citadel, modeled on classical Ottoman style.', latitude: 30.0287, longitude: 31.2599, rating: 4.6, estimated_duration: 1.5, average_cost: 10.00 },
          { name: 'Khan el-Khalili Bazaar', category: 'Shopping Areas', description: 'Famous historic souq packed with spices, perfumes, copperware, and traditional goods.', latitude: 30.0477, longitude: 31.2623, rating: 4.5, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Nile Felucca Ride', category: 'Local Attractions', description: 'Relaxing sailing cruise down the River Nile in a traditional wooden sailboat.', latitude: 30.0385, longitude: 31.2268, rating: 4.4, estimated_duration: 1.5, average_cost: 10.00 },
          { name: 'Coptic Cairo Historic Sites', category: 'Historical Places', description: 'Historical area filled with churches, synagogues, and the Babylon Fortress ruins.', latitude: 30.0062, longitude: 31.2301, rating: 4.5, estimated_duration: 2.5, average_cost: 0.00 },
          { name: 'Pyramids Desert ATV Quad Safari', category: 'Adventure Spots', description: 'Exciting quad bike trip across the sand dunes adjacent to the Giza Plateau.', latitude: 29.9802, longitude: 31.1150, rating: 4.6, estimated_duration: 3.0, average_cost: 30.00 }
        ]
      },
      {
        city_name: 'Rio de Janeiro',
        country: 'Brazil',
        latitude: -22.9068,
        longitude: -43.1729,
        description: 'Famed for its Copacabana beach, Christ the Redeemer statue, Carnival festival, and mountain views.',
        attractions: [
          { name: 'Christ the Redeemer', category: 'Temples', description: 'Colossal art deco statue of Jesus Christ atop Mount Corcovado, looking down on the city.', latitude: -22.9519, longitude: -43.2105, rating: 4.8, estimated_duration: 2.0, average_cost: 18.00 },
          { name: 'Sugarloaf Mountain (Pão de Açúcar)', category: 'Local Attractions', description: 'Peak rising out of the harbor, reached by glass-walled cable cars offering scenic vistas.', latitude: -22.9492, longitude: -43.1546, rating: 4.7, estimated_duration: 2.5, average_cost: 25.00 },
          { name: 'Copacabana Beach', category: 'Beaches', description: 'Famous 4km sweeping beach crescent, packed with beach volleyball, cafes, and sunbathers.', latitude: -22.9712, longitude: -43.1825, rating: 4.6, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Tijuca National Park', category: 'Parks', description: 'Massive tropical rainforest located inside Rio, containing hiking trails and waterfalls.', latitude: -22.9622, longitude: -43.2505, rating: 4.7, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Museum of Tomorrow', category: 'Museums', description: 'Futuristic science museum on the Mauá Pier, exploring sustainability and Earth\'s future.', latitude: -22.8962, longitude: -43.1795, rating: 4.5, estimated_duration: 2.0, average_cost: 6.00 },
          { name: 'Saara Shopping District', category: 'Shopping Areas', description: 'Sprawling outdoor market area selling everything from souvenirs to clothing at cheap rates.', latitude: -22.9062, longitude: -43.1842, rating: 4.2, estimated_duration: 2.5, average_cost: 0.00 },
          { name: 'Escadaria Selarón', category: 'Historical Places', description: 'Famous vibrant tiled staircase created by artist Jorge Selarón as a tribute to Brazil.', latitude: -22.9157, longitude: -43.1796, rating: 4.5, estimated_duration: 1.0, average_cost: 0.00 },
          { name: 'Hang Gliding from Pedra Bonita', category: 'Adventure Spots', description: 'Tandem hang gliding over the forest and mountains, landing on the sands of São Conrado.', latitude: -22.9904, longitude: -43.2758, rating: 4.8, estimated_duration: 2.0, average_cost: 150.00 }
        ]
      },
      {
        city_name: 'Bangkok',
        country: 'Thailand',
        latitude: 13.7563,
        longitude: 100.5018,
        description: 'Vibrant capital known for ornate temples, lively street life, and shopping canals.',
        attractions: [
          { name: 'The Grand Palace', category: 'Historical Places', description: 'Ornate royal compound containing administrative buildings and the Emerald Buddha temple.', latitude: 13.7500, longitude: 100.4913, rating: 4.7, estimated_duration: 3.0, average_cost: 15.00 },
          { name: 'Wat Arun (Temple of Dawn)', category: 'Temples', description: 'Iconic riverside temple covered in colorful porcelain and seashells, lit up beautifully at night.', latitude: 13.7437, longitude: 100.4889, rating: 4.6, estimated_duration: 1.5, average_cost: 3.00 },
          { name: 'Lumphini Park', category: 'Parks', description: 'Lush central park with artificial lakes, boats, walking paths, and resident monitor lizards.', latitude: 13.7313, longitude: 100.5414, rating: 4.5, estimated_duration: 1.5, average_cost: 0.00 },
          { name: 'Bangkok National Museum', category: 'Museums', description: 'Displays Thai art and historical relics, located inside a former royal palace.', latitude: 13.7578, longitude: 100.4925, rating: 4.3, estimated_duration: 2.5, average_cost: 6.00 },
          { name: 'Chatuchak Weekend Market', category: 'Shopping Areas', description: 'One of the world\'s largest open-air markets, housing over 15,000 stalls.', latitude: 13.7997, longitude: 100.5511, rating: 4.6, estimated_duration: 4.0, average_cost: 0.00 },
          { name: 'Chao Phraya River Dinner Cruise', category: 'Local Attractions', description: 'Beautiful cruise on a luxury boat with a buffet dinner and classical Thai dancing.', latitude: 13.7312, longitude: 100.5097, rating: 4.5, estimated_duration: 2.0, average_cost: 25.00 },
          { name: 'Rajadamnern Muay Thai Match', category: 'Adventure Spots', description: 'Lively, authentic martial arts bouts in one of Bangkok\'s historic stadiums.', latitude: 13.7573, longitude: 100.5091, rating: 4.6, estimated_duration: 3.0, average_cost: 35.00 },
          { name: 'Bang Saen Beach Resort', category: 'Beaches', description: 'The closest beach getaway to Bangkok, lined with deck chairs and seafood stalls.', latitude: 13.2923, longitude: 100.9022, rating: 4.0, estimated_duration: 4.0, average_cost: 0.00 }
        ]
      },
      {
        city_name: 'Cape Town',
        country: 'South Africa',
        latitude: -33.9249,
        longitude: 18.4241,
        description: 'A harbor city set against the imposing backdrop of Table Mountain and Boulders Beach.',
        attractions: [
          { name: 'Table Mountain Aerial Cableway', category: 'Local Attractions', description: 'Cable car ride to the flat-topped mountain, offering panoramic views of Cape Town.', latitude: -33.9613, longitude: 18.4068, rating: 4.8, estimated_duration: 3.0, average_cost: 24.00 },
          { name: 'Robben Island Museum', category: 'Historical Places', description: 'Historical island prison where Nelson Mandela was held for 18 years, guided by ex-prisoners.', latitude: -33.8076, longitude: 18.3712, rating: 4.6, estimated_duration: 3.5, average_cost: 26.00 },
          { name: 'Kirstenbosch Botanical Gardens', category: 'Parks', description: 'Acclaimed botanic gardens at the foot of Table Mountain, featuring a canopy walkway.', latitude: -33.9877, longitude: 18.4323, rating: 4.7, estimated_duration: 2.5, average_cost: 6.00 },
          { name: 'District Six Museum', category: 'Museums', description: 'Exhibiting the history and memory of forced displacement in the District Six area.', latitude: -33.9288, longitude: 18.4278, rating: 4.4, estimated_duration: 1.5, average_cost: 3.00 },
          { name: 'V&A Waterfront Shopping', category: 'Shopping Areas', description: 'Historical harbor-side development packed with retail outlets, dining, and crafts.', latitude: -33.9036, longitude: 18.4206, rating: 4.6, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Clifton 4th Beach', category: 'Beaches', description: 'Pristine, wind-sheltered beach known for white sands and beautiful sunsets.', latitude: -33.9405, longitude: 18.3755, rating: 4.7, estimated_duration: 3.0, average_cost: 0.00 },
          { name: 'Shark Cage Diving Gansbaai', category: 'Adventure Spots', description: 'High-adrenaline excursion to observe great white sharks from a secure steel cage.', latitude: -34.5802, longitude: 19.3512, rating: 4.7, estimated_duration: 5.0, average_cost: 140.00 },
          { name: 'Boulders Beach Penguin Colony', category: 'Local Attractions', description: 'Sheltered beach featuring soft sands, giant granite rocks, and free-roaming jackass penguins.', latitude: -34.1971, longitude: 18.4626, rating: 4.7, estimated_duration: 2.0, average_cost: 11.00 }
        ]
      }
    ];

    for (const dest of destinationsData) {
      console.log(`Inserting destination: ${dest.city_name}, ${dest.country}...`);
      
      const res = await query(
        `INSERT INTO destinations (city_name, country, latitude, longitude, description) 
         VALUES ($1, $2, $3, $4, $5) 
         ON CONFLICT (city_name, country) DO UPDATE SET 
           latitude = EXCLUDED.latitude, 
           longitude = EXCLUDED.longitude, 
           description = EXCLUDED.description
         RETURNING id`,
        [dest.city_name, dest.country, dest.latitude, dest.longitude, dest.description]
      );
      
      const destinationId = res.rows[0].id;
      
      // Delete existing attractions to avoid duplicates before inserting
      await query('DELETE FROM attractions WHERE destination_id = $1', [destinationId]);
      
      for (const attr of dest.attractions) {
        await query(
          `INSERT INTO attractions (destination_id, name, category, description, latitude, longitude, rating, estimated_duration, average_cost) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [destinationId, attr.name, attr.category, attr.description, attr.latitude, attr.longitude, attr.rating, attr.estimated_duration, attr.average_cost]
        );
      }
    }

    // 4. Seed Feedbacks
    console.log('Seeding feedbacks...');
    const feedbacksData = [
      {
        email: 'admin17@gmail.com',
        rating: 5,
        comment: 'SmartTrip Planner saved us hours. We did a 5-day trip to Tokyo and the sequencing clustered Shibuya and Asakusa perfectly on separate days. The budget estimate was within 10% of our actual spend!'
      },
      {
        email: 'admin17@gmail.com',
        rating: 5,
        comment: 'As a solo backpacker, keeping standard costs low is crucial. The Budget travel setting generated a perfect list of free parks, museums, and temples, saving my wallet. Downloading the PDF was a huge plus!'
      },
      {
        email: 'admin17@gmail.com',
        rating: 5,
        comment: "We planned a family trip of 5 members to Paris. The coordinator multiplier adjusted food/hotel rates accurately and scheduled attractions with perfect duration limits so the kids didn't get overtired."
      }
    ];

    // Delete existing feedbacks to start fresh
    await query('DELETE FROM feedbacks');

    for (const fb of feedbacksData) {
      const uId = userIds[fb.email];
      if (uId) {
        await query(
          'INSERT INTO feedbacks (user_id, rating, comment) VALUES ($1, $2, $3)',
          [uId, fb.rating, fb.comment]
        );
      }
    }
    console.log('✓ Feedbacks seeded successfully.');

    console.log('✓ Seeding complete. All destinations and attractions loaded.');
  } catch (err) {
    console.error('Error seeding database:', err);
  }
}

// Run if called directly
if (require.main === module) {
  seed().then(() => process.exit(0));
}

module.exports = seed;

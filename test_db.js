const { Client } = require('pg');

async function testConnection() {
  const passwords = ['postgres', 'admin', 'root', '1234', '123456', ''];
  for (const password of passwords) {
    console.log(`Testing password: "${password}"...`);
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'postgres',
      password: password,
      database: 'smart_trip_planner',
    });

    try {
      await client.connect();
      console.log(`Successfully connected using password: "${password}"`);
      
      // Check if we can create our database
      const res = await client.query('SELECT version();');
      console.log('Database version:', res.rows[0].version);
      
      await client.end();
      return;
    } catch (err) {
      console.log(`Failed with password "${password}":`, err.message);
    }
  }
}

testConnection();

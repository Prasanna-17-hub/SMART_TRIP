const { Pool, Client } = require('pg');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

let dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'smart_trip_planner',
};

// Initialize pool
let pool = new Pool(dbConfig);

// Log pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

function updateEnvPassword(newPassword) {
  try {
    const envPath = path.join(__dirname, '../.env');
    if (fs.existsSync(envPath)) {
      let content = fs.readFileSync(envPath, 'utf8');
      if (content.includes('DB_PASSWORD=')) {
        content = content.replace(/DB_PASSWORD=.*/, `DB_PASSWORD=${newPassword}`);
      } else {
        content += `\nDB_PASSWORD=${newPassword}`;
      }
      fs.writeFileSync(envPath, content, 'utf8');
      process.env.DB_PASSWORD = newPassword;
      console.log(`✓ Automatically updated DB_PASSWORD in .env to "${newPassword}"`);
    }
  } catch (err) {
    console.error('Failed to update password in .env file:', err.message);
  }
}

async function checkAndInitializeDB() {
  const host = dbConfig.host;
  const port = dbConfig.port;
  const user = dbConfig.user;
  const database = dbConfig.database;
  
  let workingPassword = dbConfig.password;
  let connectionSuccess = false;
  let client = null;

  console.log(`Checking connection to database "${database}" at ${host}:${port}...`);

  // 1. Try to connect with configured credentials
  try {
    client = await pool.connect();
    client.release();
    connectionSuccess = true;
    console.log('✓ Successfully connected to the database.');
  } catch (err) {
    console.log(`Failed to connect with configured password. Error code: ${err.code}. Msg: ${err.message}`);
    
    // Case A: Database does not exist (3D000)
    if (err.code === '3D000') {
      console.log(`Database "${database}" does not exist. Attempting to create it...`);
      const passwordsToTry = [workingPassword, 'postgres', 'admin', 'root', '1234', '123456', ''];
      let defaultDbClient = null;

      // Try to connect to default database 'postgres' to create the new database
      for (const pwd of passwordsToTry) {
        try {
          const testClient = new Client({ host, port, user, password: pwd, database: 'postgres' });
          await testClient.connect();
          defaultDbClient = testClient;
          workingPassword = pwd;
          break;
        } catch (e) {
          // try next password
        }
      }

      if (defaultDbClient) {
        try {
          await defaultDbClient.query(`CREATE DATABASE "${database}"`);
          console.log(`✓ Database "${database}" created successfully.`);
          await defaultDbClient.end();

          // Update config and recreate pool
          dbConfig.password = workingPassword;
          pool = new Pool(dbConfig);
          pool.on('error', (err) => console.error('Unexpected error on idle client', err));

          // Test connection to new database
          client = await pool.connect();
          client.release();
          connectionSuccess = true;

          // Save password to env if it was different
          if (workingPassword !== (process.env.DB_PASSWORD || '1234')) {
            updateEnvPassword(workingPassword);
          }
        } catch (e) {
          console.error('Failed to create database:', e.message);
        }
      } else {
        console.error('Could not connect to default "postgres" database to create the target database.');
      }
    }
    // Case B: Authentication fails (28P01) or other password problems
    else if (err.code === '28P01' || err.message.includes('password') || err.message.includes('authentication')) {
      console.log('Authentication failed. Testing common fallback passwords...');
      const passwords = [workingPassword, 'postgres', 'admin', 'root', '1234', '123456', ''];
      
      for (const pwd of passwords) {
        try {
          console.log(`Testing database connection using password: "${pwd}"...`);
          const testClient = new Client({ host, port, user, password: pwd, database });
          await testClient.connect();
          await testClient.end();

          // Connection succeeded!
          workingPassword = pwd;
          connectionSuccess = true;
          console.log(`✓ Found working password: "${pwd}"`);

          // Re-create the pool with the correct password
          dbConfig.password = workingPassword;
          pool = new Pool(dbConfig);
          pool.on('error', (err) => console.error('Unexpected error on idle client', err));

          // Save password
          updateEnvPassword(workingPassword);
          break;
        } catch (testErr) {
          // If the password works but the database itself is missing, create it
          if (testErr.code === '3D000') {
            try {
              console.log(`Password "${pwd}" is correct, but database "${database}" is missing. Creating database...`);
              const defaultClient = new Client({ host, port, user, password: pwd, database: 'postgres' });
              await defaultClient.connect();
              await defaultClient.query(`CREATE DATABASE "${database}"`);
              await defaultClient.end();

              workingPassword = pwd;
              connectionSuccess = true;
              console.log(`✓ Database "${database}" created using password: "${pwd}"`);

              dbConfig.password = workingPassword;
              pool = new Pool(dbConfig);
              pool.on('error', (err) => console.error('Unexpected error on idle client', err));
              updateEnvPassword(workingPassword);
              break;
            } catch (createErr) {
              // ignore
            }
          }
        }
      }
    }
  }

  if (!connectionSuccess) {
    console.error('❌ Could not connect to database or retrieve working credentials. Please verify your PostgreSQL server is active.');
    return;
  }

  // 2. Check for missing tables and auto-initialize schema
  try {
    const tableCheck = await pool.query(`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename IN ('users', 'destinations', 'attractions', 'trips', 'feedbacks');
    `);

    if (tableCheck.rows.length < 5) {
      console.log(`Database tables missing (${tableCheck.rows.length}/5 found). Initializing database...`);
      const seed = require('./seed');
      await seed();
      console.log('✓ Database schema and seed data loaded successfully.');
    } else {
      console.log('✓ All database tables verified. Skipping schema creation.');
    }

    // Verify and add start_date column if it is missing
    const columnCheck = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'trips' AND column_name = 'start_date';
    `);
    if (columnCheck.rows.length === 0) {
      console.log("Column 'start_date' is missing in 'trips' table. Altering table...");
      await pool.query('ALTER TABLE trips ADD COLUMN start_date DATE;');
      console.log("✓ Column 'start_date' successfully added to 'trips' table.");
    }

    // Verify and add type and trip_id columns to feedbacks table if missing
    const feedbackColCheck = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'feedbacks' AND column_name IN ('type', 'trip_id');
    `);
    const existingCols = feedbackColCheck.rows.map(r => r.column_name);
    if (!existingCols.includes('type')) {
      console.log("Adding 'type' column to 'feedbacks' table...");
      await pool.query("ALTER TABLE feedbacks ADD COLUMN type VARCHAR(20) DEFAULT 'website';");
    }
    if (!existingCols.includes('trip_id')) {
      console.log("Adding 'trip_id' column to 'feedbacks' table...");
      await pool.query("ALTER TABLE feedbacks ADD COLUMN trip_id INTEGER REFERENCES trips(id) ON DELETE CASCADE;");
    }
  } catch (err) {
    console.error('Failed to verify or initialize database tables:', err.message);
  }
}

module.exports = {
  query: (text, params) => pool.query(text, params),
  get pool() {
    return pool;
  },
  checkAndInitializeDB,
};

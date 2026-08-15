-- Schema for SmartTrip Planner

-- Drop tables if they exist to start fresh
DROP TABLE IF EXISTS feedbacks CASCADE;
DROP TABLE IF EXISTS trips CASCADE;
DROP TABLE IF EXISTS attractions CASCADE;
DROP TABLE IF EXISTS destinations CASCADE;
DROP TABLE IF EXISTS users CASCADE;


-- Create Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255),
  role VARCHAR(50) DEFAULT 'user',
  profile_image TEXT,
  google_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Destinations Table
CREATE TABLE destinations (
  id SERIAL PRIMARY KEY,
  city_name VARCHAR(255) NOT NULL,
  country VARCHAR(255) NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  description TEXT,
  UNIQUE(city_name, country)
);

-- Create Attractions Table
CREATE TABLE attractions (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  rating NUMERIC(3, 1) DEFAULT 4.0,
  estimated_duration NUMERIC(3, 1) DEFAULT 2.0, -- supports decimal hours like 1.5 or 2.5
  average_cost NUMERIC(10, 2) DEFAULT 0.0
);

-- Create Trips Table
CREATE TABLE trips (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  destination VARCHAR(255) NOT NULL,
  budget NUMERIC(10, 2) NOT NULL,
  duration INTEGER NOT NULL,
  travel_style VARCHAR(50) NOT NULL,
  companion_type VARCHAR(50) NOT NULL,
  itinerary JSONB NOT NULL,
  total_cost NUMERIC(10, 2) NOT NULL,
  start_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Feedbacks Table
CREATE TABLE feedbacks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  trip_id INTEGER REFERENCES trips(id) ON DELETE CASCADE,
  type VARCHAR(20) DEFAULT 'website',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexing for performance
CREATE INDEX idx_trips_user_id ON trips(user_id);
CREATE INDEX idx_attractions_destination_id ON attractions(destination_id);
CREATE INDEX idx_feedbacks_user_id ON feedbacks(user_id);


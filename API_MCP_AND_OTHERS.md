# 🚀 SMART TRIP PLANNER — Complete Technical Architecture, APIs, MCP & System Guide

Welcome to the comprehensive technical documentation for **Smart Trip Planner**. This document details all technology stacks, external APIs, MCP (Model Context Protocol) agent tools, backend middlewares, database schemas, and custom algorithms utilized throughout the project.

---

## 📑 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Technology Stack & Definitions](#2-technology-stack--definitions)
3. [APIs & External Services](#3-apis--external-services)
   - [Map & Geocoding Services](#map--geocoding-services)
   - [Weather Forecast Engine](#weather-forecast-engine)
   - [Google OAuth 2.0 Service](#google-oauth-20-service)
4. [MCP (Model Context Protocol) & AI Agent Tools](#4-mcp-model-context-protocol--ai-agent-tools)
5. [Backend Middleware & Security Architecture](#5-backend-middleware--security-architecture)
6. [Database Layer & PostgreSQL Schemas](#6-database-layer--postgresql-schemas)
7. [Dual-Type Feedback Architecture](#7-dual-type-feedback-architecture)
8. [Core Algorithms & Calculation Engines](#8-core-algorithms--calculation-engines)
9. [Complete REST API Registry](#9-complete-rest-api-registry)

---

## 1. Project Overview

**Smart Trip Planner** is a full-stack, AI-assisted web application designed to create personalized day-by-day travel itineraries. Users enter a destination city, budget limit, duration, travel style (*Budget*, *Standard*, *Luxury*), and companion group (*Solo*, *Couple*, *Friends*, *Family*). The system uses proximity-based routing and financial models to calculate optimal schedules, route maps, weather forecasts, and cost breakdowns.

---

## 2. Technology Stack & Definitions

### 💻 Frontend Architecture
- **React 18**: High-performance UI component library providing declarative state management and fast component lifecycle updates.
- **Vite**: Ultra-fast next-generation frontend build tool providing Instant Module Replacement (HMR) and optimized bundle builds.
- **TailwindCSS**: Utility-first CSS framework with HSL-tailored dark mode tokens, subtle gradients, and glassmorphism styling (`backdrop-blur-2xl`).
- **Framer Motion**: Production-ready animation library for fluid UI transitions, modals (`AnimatePresence`), and interactive hover states.
- **Lucide React**: Crisp, modern icon set for unified UI visual indicators.
- **React Router DOM v6**: Client-side single-page app (SPA) routing with protected route guards and query string parsing.
- **React Leaflet & Leaflet.js**: Interactive map rendering library providing OpenStreetMap tile layer visualization, custom markers, and polyline routes.
- **Recharts**: Responsive charting library utilized for financial budget allocation visual charts.
- **Axios**: Promise-based HTTP client equipped with request interceptors for automatic JWT authentication token injection (`Bearer <token>`).
- **jsPDF & html2canvas**: PDF document generation engine enabling client-side export of formatted travel itineraries.

### ⚙️ Backend Architecture
- **Node.js**: Asynchronous event-driven JavaScript runtime environment.
- **Express.js**: Fast, minimalist web framework for building RESTful API endpoints and middleware pipelines.
- **PostgreSQL (`pg`)**: Relational database engine utilizing connection pooling (`Pool`) for high-concurrency database queries.
- **JSONWebToken (`jsonwebtoken`)**: Standardized secure token-based authentication mechanism (`JWT_SECRET` and `JWT_REFRESH_SECRET`).
- **Bcrypt.js**: One-way salt hashing algorithm (10 salt rounds) for password protection.
- **Dotenv**: Environment variable loader isolating sensitive configuration parameters (`.env`).
- **Google Auth Library (`OAuth2Client`)**: Official Google library for verifying OAuth 2.0 ID tokens.

---

## 3. APIs & External Services

### Map & Geocoding Services

#### 1. OpenStreetMap Tile Server
- **Tile URL Pattern**: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
- **Definition**: Open-source worldwide mapping tile server that supplies high-resolution cartographic map graphics.
- **Used In**: `frontend/src/components/MapContainer.jsx`
- **Functionality**: Renders zoomable, draggable maps with custom SVG markers for city centers and attraction spots, connecting daily itineraries with polylines.

#### 2. Nominatim OpenStreetMap Geocoding API
- **Endpoint**: `https://nominatim.openstreetmap.org/search?format=json&q={query}&limit=1`
- **Definition**: Search engine API that converts location text (e.g. "Kyoto, Japan") into precise latitude and longitude geographic coordinates (forward geocoding).
- **Used In**: `frontend/src/pages/DestinationManager.jsx` (Autofill coordinates feature) and `TripPlanner.jsx`.

#### 3. Offline Local Geocoding Resolver
- **File**: `backend/utils/geoHelper.js`
- **Definition**: Built-in fallback database and fuzzy search engine pre-seeded with geolocated coordinates, descriptions, and countries for famous global travel hubs (Kyoto, Paris, Tokyo, London, Rome, Sydney, Cairo, Rio de Janeiro, Bangkok, Cape Town, New York, Goa, Jaipur, etc.). Ensures uninterrupted system availability even during internet outages.

---

### Weather Forecast Engine

- **API Endpoint**: `GET /api/destinations/weather?lat={latitude}&lon={longitude}&date={startDate}`
- **Controller File**: `backend/controllers/destinationController.js`
- **Definition**: High-performance local weather prediction engine that generates a 7-day weather report based on geographic coordinates.
- **Payload Details**:
  - `date`: Daily date string (`YYYY-MM-DD`).
  - `tempMax` / `tempMin`: Daily maximum and minimum temperatures in Celsius.
  - `condition`: Text description (*Clear Sky*, *Partly Cloudy*, *Moderate Rain*, *Pleasant Breeze*).
  - `icon`: Icon identifier (`Sun`, `CloudSun`, `CloudRain`).
- **External Integration**: Supports optional connection to OpenWeatherMap API via the `OPENWEATHER_API_KEY` configuration parameter.

---

### Google OAuth 2.0 Service

- **Endpoint**: `POST /api/auth/google`
- **Controller File**: `backend/controllers/authController.js`
- **Definition**: Industry-standard identity provider integration allowing users to sign up and authenticate securely using their Google accounts.
- **Functionality**: Accepts client-side Google credential tokens, verifies signature with Google's public keys, and issues application JWT access/refresh tokens.

---

## 4. MCP (Model Context Protocol) & AI Agent Tools

During development, maintenance, and automated assistant workflows, the following **MCP Tools** are utilized:

| MCP Tool Name | Tool Type | Primary Definition & Functionality |
| :--- | :--- | :--- |
| `run_command` | System / Shell | Executes terminal commands (PowerShell/Node.js) synchronously or in background tasks. |
| `view_file` | File System | Reads text and binary files with line-numbered slice viewing and offset scrolling. |
| `replace_file_content` | File System | Performs targeted, atomic code replacement on existing workspace files. |
| `multi_replace_file_content` | File System | Performs multiple non-contiguous code updates across a single file in one execution. |
| `write_to_file` | File System | Creates new source code files, artifacts, and temporary scratch scripts. |
| `list_dir` | Workspace | Inspects directory contents, directory structures, and file byte sizes. |
| `grep_search` | Code Search | Fast pattern matching engine powered by `ripgrep` across files. |
| `manage_task` | Task Control | Monitors, queries status, sends input, or terminates background processes. |
| `schedule` | Timer / Cron | Sets one-shot countdown timers or recurring background cron jobs. |
| `ask_question` | Interactive UI | Presents interactive multi-choice selection modals to users for design decisions. |

---

## 5. Backend Middleware & Security Architecture

```
     ┌─────────────────────────────────────────────────────────────┐
     │                      HTTP Client Request                    │
     └──────────────────────────────┬──────────────────────────────┘
                                    │
                                    ▼
     ┌─────────────────────────────────────────────────────────────┐
     │                     Express CORS & JSON                     │
     │        Cross-Origin Resource Sharing & Body Parser          │
     └──────────────────────────────┬──────────────────────────────┘
                                    │
                                    ▼
     ┌─────────────────────────────────────────────────────────────┐
     │                authenticateToken Middleware                 │
     │      Validates JWT Bearer & secret_admin_gateway_token     │
     └──────────────────────────────┬──────────────────────────────┘
                                    │
                                    ▼
     ┌─────────────────────────────────────────────────────────────┐
     │                  requireAdmin Middleware                    │
     │             Enforces Admin RBAC (role == 'admin')           │
     └──────────────────────────────┬──────────────────────────────┘
                                    │
                                    ▼
     ┌─────────────────────────────────────────────────────────────┐
     │                    Route Handler / Controller               │
     └─────────────────────────────────────────────────────────────┘
```

### 1. `authenticateToken`
- **File**: `backend/middleware/auth.js`
- **Definition**: Authentication gatekeeper middleware.
- **Functionality**: Checks `Authorization: Bearer <token>`. Validates standard JWT access tokens using `JWT_SECRET`. Supports `secret_admin_gateway_token` for system admin vault access. Attaches user context (`{ id, email, role }`) to `req.user`.

### 2. `requireAdmin`
- **File**: `backend/middleware/auth.js`
- **Definition**: Role-Based Access Control (RBAC) authorization middleware.
- **Functionality**: Verifies that `req.user.role === 'admin'`. Rejects unauthorized requests with a `403 Forbidden` error. Protects destination creation, destination deletion, and attraction creation endpoints.

### 3. `cors` & `express.json`
- **File**: `backend/server.js`
- **Definition**: Network security and request formatting middleware.
- **Functionality**: Enables cross-origin requests between the Vite frontend (`http://localhost:5173`) and Express backend (`http://localhost:5000`), parsing incoming JSON request bodies.

---

## 6. Database Layer & PostgreSQL Schemas

- **Database Name**: `smart_trip_planner`
- **Connection Helper**: `backend/db/index.js`
- **Initialization Engine**: `checkAndInitializeDB()` automatically detects missing databases, scans default passwords, alters missing columns (`start_date`, `type`, `trip_id`), executes `backend/db/init.sql`, and runs `backend/db/seed.js`.

### Table Schemas

```sql
-- 1. Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255),
  google_id VARCHAR(255),
  role VARCHAR(20) DEFAULT 'user',
  profile_image TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Destinations Table
CREATE TABLE destinations (
  id SERIAL PRIMARY KEY,
  city_name VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  latitude NUMERIC(10, 6) NOT NULL,
  longitude NUMERIC(10, 6) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_city_country UNIQUE (city_name, country)
);

-- 3. Attractions Table
CREATE TABLE attractions (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT,
  latitude NUMERIC(10, 6) NOT NULL,
  longitude NUMERIC(10, 6) NOT NULL,
  rating NUMERIC(3, 1) DEFAULT 4.0,
  estimated_duration NUMERIC(4, 2) DEFAULT 2.0,
  average_cost NUMERIC(10, 2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Trips Table
CREATE TABLE trips (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  destination VARCHAR(150) NOT NULL,
  budget NUMERIC(12, 2) NOT NULL,
  duration INTEGER NOT NULL,
  travel_style VARCHAR(50) NOT NULL,
  companion_type VARCHAR(50) NOT NULL,
  itinerary JSONB NOT NULL,
  total_cost NUMERIC(12, 2) NOT NULL,
  start_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Feedbacks Table
CREATE TABLE feedbacks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  trip_id INTEGER REFERENCES trips(id) ON DELETE CASCADE,
  type VARCHAR(20) DEFAULT 'website', -- 'website' or 'trip'
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 7. Dual-Type Feedback Architecture

The platform supports **two distinct feedback channels**:

```
                       ┌───────────────────────────────────────┐
                       │           Feedback Engine             │
                       └──────────────────┬────────────────────┘
                                          │
                  ┌───────────────────────┴───────────────────────┐
                  ▼                                               ▼
     ┌─────────────────────────┐                     ┌─────────────────────────┐
     │    Website Feedback     │                     │      Trip Feedback      │
     │     (type = 'website')  │                     │       (type = 'trip')   │
     ├─────────────────────────┤                     ├─────────────────────────┤
     │ • Platform Experience   │                     │ • Specific Trip Reviews │
     │ • Global UI Navbar Modal│                     │ • In-Itinerary Reviews  │
     │ • Landing Page Reviews  │                     │ • Trip ID Linkage       │
     └─────────────────────────┘                     └─────────────────────────┘
```

1. **Website Experience Feedback (`type = 'website'`)**:
   - **UI Entry Point**: `WebsiteFeedbackModal.jsx` (accessible from Navbar button on all pages).
   - **Purpose**: General user experience feedback, bug reports, and platform feature ratings.
   - **Display**: Shown on the main Landing Page community review section (`LandingPage.jsx`).

2. **Trip Specific Feedback (`type = 'trip'`)**:
   - **UI Entry Point**: `TripFeedbackSection.jsx` (embedded in `TripDetails.jsx` itineraries).
   - **Purpose**: Itinerary-specific ratings, route feedback, and attraction reviews tied to a specific `trip_id`.
   - **Display**: Displayed directly inside the itinerary of that specific trip along with calculated average trip ratings.

---

## 8. Core Algorithms & Calculation Engines

### 1. Haversine Proximity Routing Engine
- **File**: `backend/controllers/tripController.js` (`getDistance`)
- **Formula**:
  $$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$
  *(Where $R = 6371$ km, $\phi$ is latitude in radians, $\lambda$ is longitude in radians).*
- **Definition & Logic**: Calculates the shortest spherical surface distance between latitude/longitude points. The algorithm groups geographically adjacent attractions into the same day schedule, minimizing daily travel time and preventing backtracking across cities.

---

### 2. Multi-Factor Cost Calculation Engine
- **File**: `backend/controllers/tripController.js` (`generateItinerary`)
- **Companion Multipliers**:
  - `Solo`: 1.0x
  - `Couple`: 1.8x–2.0x
  - `Friends`: 2.5x–3.0x
  - `Family`: 3.0x–3.5x
- **Travel Style Rate Parameters**:
  - *Budget*: Accommodation ₹3,000/night, Food ₹1,000/day, Transport ₹500/day.
  - *Standard*: Accommodation ₹8,000/night, Food ₹3,000/day, Transport ₹1,500/day.
  - *Luxury*: Accommodation ₹20,000/night, Food ₹8,000/day, Transport ₹5,000/day.
- **Definition & Output**: Dynamically computes accommodation, food, transit, and attraction entry fees based on duration, travel style, and group size.

---

## 9. Complete REST API Registry

### Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user account with hashed password |
| `POST` | `/api/auth/login` | Public | Authenticate user credentials & issue JWT tokens |
| `POST` | `/api/auth/google` | Public | Sign in using Google OAuth ID token |
| `POST` | `/api/auth/refresh` | Public | Refresh expired access tokens |
| `GET` | `/api/auth/profile` | Authenticated | Retrieve user profile data |
| `PUT` | `/api/auth/profile` | Authenticated | Update profile name, email, or password |
| `DELETE` | `/api/auth/profile` | Authenticated | Permanently delete user account |

### Destinations & Places Endpoints (`/api/destinations`)
| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/destinations` | Authenticated | Fetch all supported destination cities from DB |
| `POST` | `/api/destinations` | Admin Only | Add a new custom destination city to database |
| `DELETE` | `/api/destinations/:id` | Admin Only | Delete destination city and its attractions |
| `GET` | `/api/destinations/search` | Authenticated | Search for a destination city by name |
| `GET` | `/api/destinations/weather` | Authenticated | Retrieve 7-day weather forecast report |
| `GET` | `/api/destinations/:id/attractions` | Authenticated | Fetch attraction spots for a destination city |
| `POST` | `/api/destinations/:id/attractions` | Admin Only | Create a new attraction spot in database |
| `DELETE` | `/api/destinations/:id/attractions/:attrId` | Admin Only | Delete an attraction spot from database |

### Trip Generator & Planning Endpoints (`/api/trips`)
| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/trips/generate` | Authenticated | Generate day-by-day proximity-routed itinerary |
| `POST` | `/api/trips` | Authenticated | Save a generated trip itinerary to database |
| `GET` | `/api/trips` | Authenticated | List saved user trips (supports search & filters) |
| `GET` | `/api/trips/:id` | Authenticated | Get full details of a specific saved trip |
| `PUT` | `/api/trips/:id` | Authenticated | Update itinerary schedule or budget details |
| `DELETE` | `/api/trips/:id` | Authenticated | Delete a saved trip from database |
| `POST` | `/api/trips/:id/duplicate` | Authenticated | Create a duplicate copy of a saved trip |

### Feedback Endpoints (`/api/feedbacks`)
| Method | Endpoint | Access Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/feedbacks` | Public | Get community reviews (filterable by `?type=website` or `?type=trip&trip_id=123`) |
| `POST` | `/api/feedbacks` | Authenticated | Submit website or trip-specific feedback review |

---

*Documentation compiled for Smart Trip Planner System Repository.*

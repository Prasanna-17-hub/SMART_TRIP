# 🌟 SmartTrip Planner

A premium, AI-assisted, interactive travel itinerary planner built using a React (Vite) frontend, Node.js (Express) backend, and a PostgreSQL database.

This project delivers a feature-rich platform enabling users to enter a destination, duration, companion count, travel style, and budget to receive a personalized day-by-day travel plan. It incorporates distance-based proximity routing, live/fallback weather forecasts, budget analysis charts, interactive map visualizations, and exports to PDF.

---

## 🗺️ System Architecture

The following diagram illustrates the workflow and interaction between the Frontend Client, backend API routes, controllers, and the PostgreSQL database.

```mermaid
graph TD
    A[Frontend React Client] -->|HTTP / JSON Web Token| B[Backend Express API Gateway]
    
    subgraph Routing Middleware
        B --> C[authRoutes]
        B --> D[tripRoutes]
        B --> E[destinationRoutes]
        B --> F[feedbackRoutes]
    end

    subgraph Service Controllers
        C --> G[authController]
        D --> H[tripController]
        E --> I[destinationController]
        F --> J[feedbackController]
    end

    subgraph Data Layer
        G & H & I & J -->|pg Pool Query| K[(PostgreSQL DB)]
    end

    subgraph External APIs
        H -->|Proximity Logic| L[Haversine Geolocation Engine]
        I -->|Fallback Weather| M[Weather Generator]
    end
    
    A -->|Auth Integration| N[Google OAuth 2.0 API]
    G -->|Token Verification| N
```

---

## ✨ Key Features

1. **Smart Day-wise Attraction Routing**: 
   - Proximity-based recommendation engine leveraging the Haversine formula to group nearby attractions, minimizing daily travel times. See [backend/controllers/tripController.js](file:///c:/Users/prasa/OneDrive/Desktop/SMART%20TRIP/backend/controllers/tripController.js).
2. **Dynamic Cost and Budgeting Engine**:
   - Accurately adjusts daily accommodation, food, and transport rates based on companion levels (`Solo`, `Couple`, `Friends`, `Family`) and travel styles (`Budget`, `Standard`, `Luxury`), calculating the remaining budget for entrance fees.
3. **Interactive Map and Charts**:
   - Built-in map overlays using **Leaflet** to plot the coordinates of scheduled attractions, and beautiful budget analysis charts with **Recharts**.
4. **Export to PDF**:
   - Saves generated itineraries locally in PDF format utilizing `jspdf` and `html2canvas`.
5. **Autopilot Database Initialization**:
   - Connects, verifies, and automatically creates the target database if missing, configures tables, and runs a comprehensive initial data seed for 9 world-famous travel destinations. See [backend/db/index.js](file:///c:/Users/prasa/OneDrive/Desktop/SMART%20TRIP/backend/db/index.js).
6. **Administrative Destination Panel**:
   - Admin routes to create/edit custom cities, description details, geolocated coordinates, and individual attraction records. See [frontend/src/pages/DestinationManager.jsx](file:///c:/Users/prasa/OneDrive/Desktop/SMART%20TRIP/frontend/src/pages/DestinationManager.jsx).

---

## 🛠️ Project Structure

```text
SMART TRIP/
├── backend/                       # Node.js + Express backend app
│   ├── api/                       # Sub-services or third-party integrations
│   ├── controllers/               # Business logic & route handlers
│   │   ├── authController.js      # User registration, login, JWT issuance, Google sign-in
│   │   ├── destinationController.js # City queries, custom attraction creation, mock weather
│   │   ├── feedbackController.js  # Customer satisfaction feedback API
│   │   └── tripController.js       # Proximity routing & dynamic budgeting algorithms
│   ├── db/                        # Database connectivity & seed files
│   │   ├── index.js               # Auto-connecting pool client & initialization script
│   │   ├── init.sql               # Base SQL table schemas and relational constraints
│   │   └── seed.js                # Default travel data containing cities and attractions
│   ├── middleware/                # JWT verification and route level restrictions
│   ├── routes/                    # API route maps
│   ├── utils/                     # Geographic coordinate fallbacks and math utilities
│   ├── .env                       # Backend local configuration (git-ignored)
│   └── server.js                  # Entrypoint initiating database and starting server
│
├── frontend/                      # React (Vite) frontend application
│   ├── src/
│   │   ├── components/            # Reusable UI modules (Charts, Maps, Navbars, Footers)
│   │   ├── context/               # AuthContext managing user session hooks
│   │   ├── pages/                 # Full view layouts (Landing page, Planners, Dashboards)
│   │   ├── services/              # API Client abstraction handlers (Axios interceptors)
│   │   ├── App.jsx                # Layout definitions and Protected/Admin routing
│   │   └── main.jsx               # Entrypoint mounting DOM node
│   ├── index.html                 # HTML root template
│   └── vite.config.js             # Vite configuration files
│
├── LICENSE                        # Project licensing documentation
├── test_db.js                     # Root connection tester script
└── package.json                   # Project scripts and general configurations
```

---

## ⚙️ Setup and Installation

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or above recommended)
- [PostgreSQL Database Server](https://www.postgresql.org/) (v14.x or above recommended)

### 2. Backend Configuration
Create a `.env` file in the [backend/](file:///c:/Users/prasa/OneDrive/Desktop/SMART%20TRIP/backend) folder:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=smart_trip_planner
JWT_SECRET=smarttrip_jwt_secret_key_12345
JWT_REFRESH_SECRET=smarttrip_jwt_refresh_secret_key_12345
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
OPENWEATHER_API_KEY=
```

> [!NOTE]
> The database connection helper [backend/db/index.js](file:///c:/Users/prasa/OneDrive/Desktop/SMART%20TRIP/backend/db/index.js) checks if the database `smart_trip_planner` exists. If not, it attempts to create it automatically using common default passwords. If successful, it automatically updates the password inside your `.env` file!

### 3. Install Dependencies & Seed
Open a terminal in the root directory:

**For the Backend:**
```bash
cd backend
npm install
# Auto-migration and database tables seed automatically on server start:
npm run dev
```

**For the Frontend:**
```bash
cd ../frontend
npm install
npm run dev
```

---

## 🛣️ API Endpoints

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/register` - Create standard user credentials.
- `POST /api/auth/login` - Sign in and receive JWT and Refresh Tokens.
- `POST /api/auth/google` - Standard Google OAuth login handler.
- `POST /api/auth/refresh` - Refresh an expired access token.
- `GET /api/auth/profile` - Retrieve profile information of the logged-in user.
- `PUT /api/auth/profile` - Update user information.

### ✈️ Trips (`/api/trips`)
- `POST /api/trips/generate` - Generate travel itineraries in-memory based on proximity calculations.
- `POST /api/trips` - Save a generated itinerary.
- `GET /api/trips` - Get saved itineraries for the logged-in user.
- `GET /api/trips/:id` - Fetch itinerary detail records.
- `DELETE /api/trips/:id` - Remove saved trips.
- `POST /api/trips/:id/duplicate` - Create a copy of a trip itinerary.

### 🏙️ Destinations & Attractions (`/api/destinations`)
- `GET /api/destinations` - View all supported destination cities.
- `POST /api/destinations` - *(Admin only)* Add a new destination.
- `GET /api/destinations/:id/attractions` - Retrieve attractions for a specific city.
- `POST /api/destinations/:id/attractions` - *(Admin only)* Add an attraction to a city.
- `GET /api/destinations/weather` - Retrieve weather reports for geolocated coordinates.

### 💬 Feedback (`/api/feedbacks`)
- `POST /api/feedbacks` - Submit review ratings (1-5 stars) and comments.
- `GET /api/feedbacks` - Retrieve all reviews.

---

## 🧪 Database Testing
You can run a connection check tool located in the root folder to confirm your database connection is active:
```bash
node test_db.js
```

---

## 📜 License
This project is open-source and licensed under the terms of the MIT License (details in [LICENSE](file:///c:/Users/prasa/OneDrive/Desktop/SMART%20TRIP/LICENSE)).

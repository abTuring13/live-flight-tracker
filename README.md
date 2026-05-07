# Live Flight Tracker ✈️

A real-time flight tracking application built with Next.js and the OpenSky Network API. This application allows users to view live flight data and search for specific flights currently in the air.

## Features

- **Live Data**: Fetches real-time ADS-B radar tracking data directly from the OpenSky Network without needing an API key.
- **Default View**: By default, it automatically shows planes that are currently approaching/landing near Barcelona (LEBL) within a 20km radius.
- **Flight Search**: Search for any active flight globally by its Callsign (e.g., `BAW` for British Airways, or specific flights like `VLG55RF`).
- **Airline Resolution**: Automatically resolves 3-letter ICAO callsigns into human-readable airline names for major global airlines.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/)
- **Language**: TypeScript
- **Styling**: Vanilla CSS Modules
- **Data Source**: [OpenSky Network REST API](https://opensky-network.org/apidoc/rest.html)

## Getting Started

Follow these instructions to get the application running on your local machine.

### Prerequisites

- Node.js
- npm (Node Package Manager)

### Installation & Launch

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm run dev
   ```

3. **View the app**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Important Note on Data Limitations

Because this app utilizes the free, anonymous tier of the OpenSky Network, it provides live radar "state vectors" rather than commercial flight schedules. Therefore:
- The "Time" displayed is the exact timestamp of the last received radar ping.
- "Origin" and "Destination" are generalized based on the country of registration and current flight altitude status (In Air vs On Ground).

import { NextResponse } from 'next/server';
import { fetchFlights } from '@/utils/flightApi';

// Common airline ICAO codes to make the UI look better
const airlineMapping: Record<string, string> = {
  'VLG': 'Vueling Airlines',
  'RYR': 'Ryanair',
  'BAW': 'British Airways',
  'EZY': 'easyJet',
  'AFR': 'Air France',
  'DLH': 'Lufthansa',
  'IBE': 'Iberia',
  'KLM': 'KLM Royal Dutch Airlines',
  'UAE': 'Emirates',
  'QTR': 'Qatar Airways',
  'AAL': 'American Airlines',
  'DAL': 'Delta Air Lines',
  'UAL': 'United Airlines',
  'WZZ': 'Wizz Air',
  'AEA': 'Air Europa',
  'TAP': 'TAP Air Portugal',
};

function getAirlineName(callsign: string | null): string {
  if (!callsign) return 'Unknown Airline';
  const code = callsign.substring(0, 3).toUpperCase();
  return airlineMapping[code] || 'Live Flight Data';
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const flightNumber = searchParams.get('flightNumber');

  let filteredStates = [];

  try {
    if (!flightNumber) {
      // Default: Live flights near Barcelona (approx 20km radius around LEBL)
      // LEBL is at 41.2974 N, 2.0833 E
      // 20km bounding box (approx +/- 0.09 deg lat, +/- 0.12 deg lon)
      const bcnStates = await fetchFlights({
        lamin: 41.2074,
        lomin: 1.9633,
        lamax: 41.3874,
        lomax: 2.2033,
      });
      
      filteredStates = bcnStates.filter(state => state.verticalRate && state.verticalRate < 0);
    } else {
      // Search: Download global state and filter by callsign
      const query = flightNumber.toLowerCase().trim();
      const allStates = await fetchFlights();
      filteredStates = allStates.filter(
        (state) => state.callsign && state.callsign.toLowerCase().includes(query)
      );
    }

    // Map OpenSky data to the frontend's expected Flight interface
    const flights = filteredStates.map((state) => {
      // Create a display location for the frontend
      const startLocation = `${state.originCountry} (ORG)`;
      const endLocation = state.onGround ? 'On Ground (GND)' : 'In Air (AIR)';

      return {
        flightNumber: state.callsign?.trim() || state.icao24,
        airline: getAirlineName(state.callsign),
        startLocation: startLocation,
        endLocation: endLocation,
        startTime: state.timePosition ? new Date(state.timePosition * 1000).toISOString() : new Date().toISOString(),
        endTime: state.lastContact ? new Date(state.lastContact * 1000).toISOString() : new Date().toISOString(),
        startTimezone: 'UTC',
        endTimezone: 'UTC',
      };
    });

    // Limit to 10 to avoid overwhelming the UI
    return NextResponse.json({ flights: flights.slice(0, 10) });
  } catch (error) {
    console.error('API Route Error:', error);
    return NextResponse.json({ flights: [], error: 'Failed to fetch live flight data' }, { status: 500 });
  }
}

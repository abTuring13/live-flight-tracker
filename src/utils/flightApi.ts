/**
 * Represents a single aircraft state vector from OpenSky Network.
 * The API returns this as an array of values in a specific order.
 */
export type OpenSkyStateVector = [
  string,           // 0: icao24 - Unique ICAO 24-bit address of the transponder in hex string representation
  string | null,    // 1: callsign - Callsign of the vehicle (8 chars). Can be null if no callsign has been received.
  string,           // 2: origin_country - Country name inferred from the ICAO 24-bit address
  number | null,    // 3: time_position - Unix timestamp (seconds) for the last position update. Can be null if no position report was received by OpenSky within the past 15s.
  number,           // 4: last_contact - Unix timestamp (seconds) for the last message received by OpenSky from this aircraft.
  number | null,    // 5: longitude - WGS84 longitude in decimal degrees. Can be null.
  number | null,    // 6: latitude - WGS84 latitude in decimal degrees. Can be null.
  number | null,    // 7: baro_altitude - Barometric altitude in meters. Can be null.
  boolean,          // 8: on_ground - Boolean value which indicates if the position was retrieved from a surface position report.
  number | null,    // 9: velocity - Velocity over ground in m/s. Can be null.
  number | null,    // 10: true_track - True track in decimal degrees clockwise from north (0-359.99). Can be null.
  number | null,    // 11: vertical_rate - Vertical rate in m/s. A positive value indicates that the airplane is climbing, a negative value indicates that it descends. Can be null.
  number[] | null,  // 12: sensors - IDs of the receivers which contributed to this state vector. Is null if no filtering for sensor was used in the request.
  number | null,    // 13: geo_altitude - Geometric altitude in meters. Can be null.
  string | null,    // 14: squawk - The transponder code aka Squawk. Can be null.
  boolean,          // 15: spi - Whether flight status indicates special purpose indicator.
  number            // 16: position_source - Origin of this state's position: 0 = ADS-B, 1 = ASTERIX, 2 = MLAT, 3 = FLARM
];

/**
 * The full response from the /api/states/all endpoint.
 */
export interface OpenSkyStatesResponse {
  time: number;
  states: OpenSkyStateVector[] | null;
}

/**
 * More usable mapped flight object.
 */
export interface Flight {
  icao24: string;
  callsign: string | null;
  originCountry: string;
  timePosition: number | null;
  lastContact: number;
  longitude: number | null;
  latitude: number | null;
  baroAltitude: number | null;
  onGround: boolean;
  velocity: number | null;
  trueTrack: number | null;
  verticalRate: number | null;
  geoAltitude: number | null;
  squawk: string | null;
  spi: boolean;
  positionSource: number;
}

/**
 * Fetches flight states from OpenSky Network.
 * Uses anonymous access (no API key required).
 * 
 * @param bounds Optional bounding box to limit results. Format: { lamin, lomin, lamax, lomax }
 */
export async function fetchFlights(bounds?: {
  lamin: number;
  lomin: number;
  lamax: number;
  lomax: number;
}): Promise<Flight[]> {
  const baseUrl = 'https://opensky-network.org/api/states/all';
  const url = bounds
    ? `${baseUrl}?lamin=${bounds.lamin}&lomin=${bounds.lomin}&lamax=${bounds.lamax}&lomax=${bounds.lomax}`
    : baseUrl;

  try {
    // We use Next.js fetch options (no-store ensures we get live data)
    const response = await fetch(url, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`OpenSky API Error: ${response.status} ${response.statusText}`);
    }

    const data: OpenSkyStatesResponse = await response.json();

    if (!data.states) {
      return [];
    }

    // Map the array elements to named properties for easier usage
    return data.states.map((state) => ({
      icao24: state[0],
      callsign: state[1] ? state[1].trim() : null, // Clean up padding whitespace from callsign
      originCountry: state[2],
      timePosition: state[3],
      lastContact: state[4],
      longitude: state[5],
      latitude: state[6],
      baroAltitude: state[7],
      onGround: state[8],
      velocity: state[9],
      trueTrack: state[10],
      verticalRate: state[11],
      geoAltitude: state[13],
      squawk: state[14],
      spi: state[15],
      positionSource: state[16],
    }));
  } catch (error) {
    console.error('Failed to fetch flight data:', error);
    throw error;
  }
}

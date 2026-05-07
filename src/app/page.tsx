"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";

interface Flight {
  flightNumber: string;
  airline: string;
  startLocation: string;
  endLocation: string;
  startTime: string;
  endTime: string;
  startTimezone: string;
  endTimezone: string;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [flights, setFlights] = useState<Flight[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Start loading immediately
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const fetchDefaultFlights = async () => {
      try {
        const res = await fetch('/api/flights');
        const data = await res.json();
        setFlights(data.flights || []);
        setHasSearched(true);
      } catch (error) {
        console.error("Failed to fetch default flights:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDefaultFlights();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If empty search, fetch default again
    if (!query.trim()) {
      setIsLoading(true);
      try {
        const res = await fetch('/api/flights');
        const data = await res.json();
        setFlights(data.flights || []);
      } catch (error) {
        console.error("Failed to fetch default flights:", error);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    
    try {
      const res = await fetch(`/api/flights?flightNumber=${encodeURIComponent(query)}`);
      const data = await res.json();
      setFlights(data.flights || []);
    } catch (error) {
      console.error("Failed to fetch flights:", error);
      setFlights([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getAirportCode = (location: string) => {
    const match = location.match(/\(([A-Z]{3})\)/);
    return match ? match[1] : location.substring(0, 3).toUpperCase();
  };

  const getCityName = (location: string) => {
    return location.replace(/\s*\([A-Z]{3}\)/, "");
  };

  return (
    <main className={styles.container}>
      <div className={styles.logoContainer}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 16V14L13 9V3.5C13 2.67 12.33 2 11.5 2C10.67 2 10 2.67 10 3.5V9L2 14V16L10 13.5V19L8 20.5V22L11.5 21L15 22V20.5L13 19V13.5L21 16Z" fill="currentColor"/>
        </svg>
      </div>
      <div className={styles.header}>
        <h1 className={styles.title}>Flight Tracker</h1>
        <p className={styles.subtitle}>Track any flight, anytime, anywhere.</p>
      </div>

      <div className={styles.searchContainer}>
        <form onSubmit={handleSearch} className={styles.form}>
          <input
            type="text"
            placeholder="ENTER FLIGHT NUMBER"
            className={styles.input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className={styles.button} disabled={isLoading}>
            {isLoading ? (
              <div className={styles.spinner} style={{width: '20px', height: '20px', borderWidth: '2px', borderColor: 'white', borderTopColor: 'transparent'}}></div>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L15.8033 15.8033C17.1605 14.1493 18 12.0002 18 9.5C18 4.80558 14.1944 1 9.5 1C4.80558 1 1 4.80558 1 9.5C1 14.1944 4.80558 18 9.5 18C11.6566 18 13.6166 17.3364 15.1979 16.2086L20.4853 21.496L21 21Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>
        </form>
      </div>

      <div className={styles.results}>
        {!isLoading && hasSearched && flights.length === 0 && (
          <div className={styles.noResults}>
            No flights found matching "{query}"
          </div>
        )}

        {!isLoading && flights.map((flight) => (
          <div key={flight.flightNumber} className={styles.flightCard}>
            <div className={styles.cardHeader}>
              <div className={styles.airlineLogo}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 16V14L13 9V3.5C13 2.67 12.33 2 11.5 2C10.67 2 10 2.67 10 3.5V9L2 14V16L10 13.5V19L8 20.5V22L11.5 21L15 22V20.5L13 19V13.5L21 16Z" fill="currentColor"/>
                </svg>
              </div>
              <div className={styles.airlineInfo}>
                <span className={styles.airline}>{flight.airline}</span>
                <span className={styles.flightNumber}>{flight.flightNumber}</span>
              </div>
            </div>
            
            <div className={styles.route}>
              <div className={styles.location}>
                <div className={styles.locationLabel}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  Origin
                </div>
                <div className={styles.airportCode}>{getAirportCode(flight.startLocation)}</div>
                <div className={styles.airportName}>{getCityName(flight.startLocation)}</div>
                <div className={styles.timeInfo}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {formatTime(flight.startTime)} <span>({flight.startTimezone})</span>
                </div>
              </div>
              
              <div className={styles.location}>
                <div className={styles.locationLabel}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  Destination
                </div>
                <div className={styles.airportCode}>{getAirportCode(flight.endLocation)}</div>
                <div className={styles.airportName}>{getCityName(flight.endLocation)}</div>
                <div className={styles.timeInfo}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {formatTime(flight.endTime)} <span>({flight.endTimezone})</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

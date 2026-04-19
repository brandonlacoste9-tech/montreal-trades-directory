/**
 * GOOGLE MAPS FRONTEND INTEGRATION - ESSENTIAL GUIDE
 *
 * USAGE FROM PARENT COMPONENT:
 * ======
 *
 * const mapRef = useRef<google.maps.Map | null>(null);
 *
 * <MapView
 *   initialCenter={{ lat: 40.7128, lng: -74.0060 }}
 *   initialZoom={15}
 *   onMapReady={(map) => {
 *     mapRef.current = map; // Store to control map from parent anytime, google map itself is in charge of the re-rendering, not react state.
 *   }}
 * />
 *
 * ======
 */

/// <reference types="@types/google.maps" />

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { createGoogleMapsLoader } from "@/lib/googleMapsLoader";

declare global {
  interface Window {
    google?: typeof google;
  }
}

const API_KEY = import.meta.env.VITE_FRONTEND_FORGE_API_KEY;
const FORGE_BASE_URL =
  import.meta.env.VITE_FRONTEND_FORGE_API_URL ||
  "https://forge.butterfly-effect.dev";
const MAPS_PROXY_URL = `${FORGE_BASE_URL}/v1/maps/proxy`;

const loadMapScript = createGoogleMapsLoader({
  getGoogle: () => window.google,
  queryExistingScript: (selector) => document.querySelector(selector) as HTMLScriptElement | null,
  createScript: () => document.createElement("script"),
  appendScript: (script) => {
    document.head.appendChild(script as HTMLScriptElement);
  },
  scriptSrc: `${MAPS_PROXY_URL}/maps/api/js?key=${API_KEY}&v=weekly&libraries=marker,places,geocoding,geometry`,
});

interface MapViewProps {
  className?: string;
  initialCenter?: google.maps.LatLngLiteral;
  initialZoom?: number;
  onMapReady?: (map: google.maps.Map) => void;
}

export function MapView({
  className,
  initialCenter = { lat: 37.7749, lng: -122.4194 },
  initialZoom = 12,
  onMapReady,
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      await loadMapScript();

      if (cancelled || !mapContainer.current || map.current || !window.google?.maps) {
        return;
      }

      map.current = new window.google.maps.Map(mapContainer.current, {
        zoom: initialZoom,
        center: initialCenter,
        mapTypeControl: true,
        fullscreenControl: true,
        zoomControl: true,
        streetViewControl: true,
        mapId: "DEMO_MAP_ID",
      });

      onMapReady?.(map.current);
    }

    init().catch((error) => {
      console.error(error);
    });

    return () => {
      cancelled = true;
    };
  }, [initialCenter, initialZoom, onMapReady]);

  return <div ref={mapContainer} className={cn("h-[500px] w-full", className)} />;
}

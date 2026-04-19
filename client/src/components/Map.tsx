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
 *     mapRef.current = map;
 *   }}
 * />
 *
 * ======
 */

/// <reference types="@types/google.maps" />

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { createGoogleMapsLoader } from "@/lib/googleMapsLoader";

declare global {
  interface Window {
    google?: typeof google;
    __quebecTradesMapsReady?: () => void;
  }
}

const API_KEY = import.meta.env.VITE_FRONTEND_FORGE_API_KEY;
const FORGE_BASE_URL =
  import.meta.env.VITE_FRONTEND_FORGE_API_URL ||
  "https://forge.butterfly-effect.dev";
const MAPS_PROXY_URL = `${FORGE_BASE_URL}/v1/maps/proxy`;
const MAPS_READY_CALLBACK = "__quebecTradesMapsReady";

const loadMapScript = createGoogleMapsLoader({
  getGoogle: () => window.google,
  getGlobalObject: () => window as unknown as Record<string, unknown>,
  queryExistingScript: (selector) => document.querySelector(selector) as HTMLScriptElement | null,
  createScript: () => document.createElement("script"),
  appendScript: (script) => {
    document.head.appendChild(script as HTMLScriptElement);
  },
  scriptSrc: `${MAPS_PROXY_URL}/maps/api/js?key=${API_KEY}&v=weekly&loading=async&callback=${MAPS_READY_CALLBACK}&libraries=marker,places,geocoding,geometry`,
  callbackName: MAPS_READY_CALLBACK,
});

interface MapViewProps {
  className?: string;
  initialCenter?: google.maps.LatLngLiteral;
  initialZoom?: number;
  onMapReady?: (map: google.maps.Map) => void;
  onLoadError?: (error: Error) => void;
  fallback?: ReactNode;
}

export function MapView({
  className,
  initialCenter = { lat: 37.7749, lng: -122.4194 },
  initialZoom = 12,
  onMapReady,
  onLoadError,
  fallback,
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await loadMapScript();

        if (cancelled || !mapContainer.current || map.current || !window.google?.maps?.Map) {
          return;
        }

        setLoadError(null);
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
      } catch (error) {
        if (cancelled) {
          return;
        }

        const normalizedError = error instanceof Error ? error : new Error("Map failed to load.");
        setLoadError(normalizedError.message);
        onLoadError?.(normalizedError);
        console.error(normalizedError);
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, [initialCenter, initialZoom, onLoadError, onMapReady]);

  return (
    <div className="relative">
      <div ref={mapContainer} className={cn("h-[500px] w-full", className, loadError ? "opacity-30" : "opacity-100")} />
      {loadError ? (
        <div className="absolute inset-0 flex items-center justify-center rounded-[inherit] border border-dashed border-white/20 bg-[#112331]/84 p-6 text-center text-sm leading-7 text-[#f3efe6]/85">
          {fallback ?? "The map is temporarily unavailable. Please use the directory filters below while the map service reconnects."}
        </div>
      ) : null}
    </div>
  );
}

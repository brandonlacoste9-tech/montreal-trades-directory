import { useEffect, useMemo, useRef, useState } from "react";
import { MapView } from "@/components/Map";
import { cityCoordinates, type DirectoryBusiness } from "@/data/quebecTrades";

type QuebecTradesMapProps = {
  businesses: DirectoryBusiness[];
  focusLocation: string;
  language: "en" | "fr";
};

type CityGroup = {
  city: string;
  businesses: DirectoryBusiness[];
};

type AdvancedMarker = google.maps.marker.AdvancedMarkerElement;

export default function QuebecTradesMap({
  businesses,
  focusLocation,
  language,
}: QuebecTradesMapProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<AdvancedMarker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [ready, setReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  const groupedCities = useMemo<CityGroup[]>(() => {
    const grouped = new Map<string, CityGroup>();

    for (const business of businesses) {
      if (!grouped.has(business.city)) {
        grouped.set(business.city, {
          city: business.city,
          businesses: [business],
        });
      } else {
        grouped.get(business.city)?.businesses.push(business);
      }
    }

    return Array.from(grouped.values()).slice(0, 12);
  }, [businesses]);

  useEffect(() => {
    if (!ready || !mapRef.current || !window.google?.maps) {
      return;
    }

    let cancelled = false;

    async function syncMarkers() {
      const markerLibrary = (await window.google!.maps.importLibrary("marker")) as google.maps.MarkerLibrary;

      if (cancelled || !mapRef.current) {
        return;
      }

      if (!infoWindowRef.current) {
        infoWindowRef.current = new window.google!.maps.InfoWindow();
      }

      markersRef.current.forEach((marker) => {
        marker.map = null;
      });
      markersRef.current = [];

      const map = mapRef.current;
      const infoWindow = infoWindowRef.current;
      const bounds = new window.google!.maps.LatLngBounds();
      const availableGroups = groupedCities.filter((group) => cityCoordinates[group.city]);

      if (availableGroups.length === 0) {
        map.setCenter({ lat: 46.8139, lng: -71.208 });
        map.setZoom(6);
        return;
      }

      availableGroups.forEach((group) => {
        const coordinate = cityCoordinates[group.city];
        const position = new window.google!.maps.LatLng(coordinate.lat, coordinate.lng);
        bounds.extend(position);

        const markerContent = document.createElement("div");
        markerContent.className = "flex h-10 min-w-10 items-center justify-center rounded-full border-2 border-[#112331] bg-[#f3efe6] px-2 text-xs font-semibold text-[#112331] shadow-[0_10px_30px_rgba(0,0,0,0.25)]";
        markerContent.textContent = `${group.businesses.length}`;

        const marker = new markerLibrary.AdvancedMarkerElement({
          map,
          position,
          title: group.city,
          content: markerContent,
        });

        const preview = group.businesses
          .slice(0, 3)
          .map((business) => business.name)
          .join("<br />");

        marker.addEventListener("gmp-click", () => {
          infoWindow.setContent(
            `<div style="min-width:220px"><strong>${group.city}</strong><br />${group.businesses.length} ${language === "en" ? "companies" : "entreprises"}<br /><br />${preview}</div>`,
          );
          infoWindow.open({ map, anchor: marker });
        });

        markersRef.current.push(marker);
      });

      if (focusLocation) {
        const focusedCity = availableGroups.find((group) =>
          group.city.toLowerCase().includes(focusLocation.toLowerCase()),
        );

        if (focusedCity) {
          const coordinate = cityCoordinates[focusedCity.city];
          map.setCenter(coordinate);
          map.setZoom(9);
          return;
        }
      }

      if (availableGroups.length === 1) {
        map.setCenter(cityCoordinates[availableGroups[0].city]);
        map.setZoom(9);
        return;
      }

      map.fitBounds(bounds, 60);
    }

    syncMarkers().catch((error) => {
      if (cancelled) {
        return;
      }

      console.error(error);
      setMapFailed(true);
    });

    return () => {
      cancelled = true;
    };
  }, [focusLocation, groupedCities, language, ready]);

  const hasBusinesses = businesses.length > 0;

  return (
    <div className="relative">
      <MapView
        className="h-[360px] rounded-[28px] border border-white/10"
        initialCenter={{ lat: 46.8139, lng: -71.208 }}
        initialZoom={6}
        onMapReady={(map) => {
          mapRef.current = map;
          setMapFailed(false);
          setReady(true);
        }}
        onLoadError={() => {
          setReady(false);
          setMapFailed(true);
        }}
        fallback={
          language === "en"
            ? "The live map is temporarily unavailable. You can still use the directory filters and city list to find Quebec companies."
            : "La carte en direct est temporairement indisponible. Vous pouvez quand même utiliser les filtres du répertoire et la liste des villes pour trouver des entreprises au Québec."
        }
      />

      {!mapFailed && !hasBusinesses ? (
        <div className="pointer-events-none absolute inset-6 flex items-center justify-center rounded-[24px] border border-dashed border-white/20 bg-[#112331]/72 p-6 text-center text-sm leading-7 text-[#f3efe6]/80">
          {language === "en"
            ? "No companies match the current filters yet. Try clearing a filter or switching to another Quebec region."
            : "Aucune entreprise ne correspond actuellement aux filtres. Essayez d'effacer un filtre ou de passer à une autre région du Québec."}
        </div>
      ) : null}
    </div>
  );
}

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

export default function QuebecTradesMap({
  businesses,
  focusLocation,
  language,
}: QuebecTradesMapProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [ready, setReady] = useState(false);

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
    if (!ready || !mapRef.current || !window.google) {
      return;
    }

    if (!infoWindowRef.current) {
      infoWindowRef.current = new window.google.maps.InfoWindow();
    }

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    const map = mapRef.current;
    const infoWindow = infoWindowRef.current;
    const bounds = new window.google.maps.LatLngBounds();
    const availableGroups = groupedCities.filter((group) => cityCoordinates[group.city]);

    if (availableGroups.length === 0) {
      map.setCenter({ lat: 46.8139, lng: -71.208 });
      map.setZoom(6);
      return;
    }

    availableGroups.forEach((group, index) => {
      const coordinate = cityCoordinates[group.city];
      const position = new window.google.maps.LatLng(coordinate.lat, coordinate.lng);
      bounds.extend(position);

      const marker = new window.google.maps.Marker({
        map,
        position,
        title: group.city,
        label: `${group.businesses.length}`,
        animation: index === 0 ? window.google.maps.Animation.DROP : undefined,
      });

      const preview = group.businesses
        .slice(0, 3)
        .map((business) => business.name)
        .join("<br />");

      marker.addListener("click", () => {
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
          setReady(true);
        }}
      />

      {!hasBusinesses ? (
        <div className="pointer-events-none absolute inset-6 flex items-center justify-center rounded-[24px] border border-dashed border-white/20 bg-[#112331]/72 p-6 text-center text-sm leading-7 text-[#f3efe6]/80">
          {language === "en"
            ? "No companies match the current filters yet. Try clearing a filter or switching to another Quebec region."
            : "Aucune entreprise ne correspond actuellement aux filtres. Essayez d'effacer un filtre ou de passer à une autre région du Québec."}
        </div>
      ) : null}
    </div>
  );
}

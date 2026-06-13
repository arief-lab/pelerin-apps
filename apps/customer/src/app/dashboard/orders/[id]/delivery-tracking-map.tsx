"use client";

import type { MapRef } from "@pèlerin-apps/ui/components/ui/map";
import {
  Map as MapComponent,
  MapControls,
  MapMarker,
  MapRoute,
  MarkerContent,
  MarkerLabel,
} from "@pèlerin-apps/ui/components/ui/map";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { orpc } from "@/utils/orpc";

/**
 * Free OpenStreetMap raster tile style for Maplibre GL.
 * Uses the standard OSM tile endpoint with no API key required.
 */
const osmStyle: Record<string, unknown> = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster",
      source: "osm",
    },
  ],
};

interface DeliveryTrackingMapProps {
  deliveryId: string;
  pollInterval?: number;
}

export default function DeliveryTrackingMap({
  deliveryId,
  pollInterval = 30000,
}: DeliveryTrackingMapProps) {
  const mapRef = useRef<MapRef | null>(null);
  const initialViewportSet = useRef(false);

  const positionQuery = useQuery({
    ...orpc.deliveries.getDriverPosition.queryOptions({
      input: { deliveryId },
    }),
    refetchInterval: pollInterval,
  });

  const data = positionQuery.data;

  // Fit map to show both pickup and delivery markers on first successful load
  useEffect(() => {
    if (!data || !mapRef.current || initialViewportSet.current) {
      return;
    }
    const centerLng = (data.pickupLng + data.deliveryLng) / 2;
    const centerLat = (data.pickupLat + data.deliveryLat) / 2;
    mapRef.current.jumpTo({
      center: [centerLng, centerLat],
      zoom: 14,
    });
    initialViewportSet.current = true;
  }, [data]);

  // Build route coordinates: pickup -> driver -> delivery
  const routeCoords: [number, number][] | undefined = data
    ? [
        [data.pickupLng, data.pickupLat],
        [data.lng, data.lat],
        [data.deliveryLng, data.deliveryLat],
      ]
    : undefined;

  if (positionQuery.isPending) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border bg-muted/20">
        <p className="text-muted-foreground text-sm">Loading map…</p>
      </div>
    );
  }

  if (positionQuery.isError) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border bg-muted/20">
        <p className="text-muted-foreground text-sm">
          Failed to load tracking data.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border bg-muted/20">
        <p className="text-muted-foreground text-sm">
          No tracking data available yet.
        </p>
      </div>
    );
  }

  return (
    <div className="h-72 w-full overflow-hidden rounded-lg border">
      <MapComponent
        className="h-full w-full"
        ref={mapRef}
        styles={{ light: osmStyle, dark: osmStyle }}
      >
        {/* Pickup pin - green */}
        <MapMarker
          latitude={data.pickupLat}
          longitude={data.pickupLng}
        >
          <MarkerContent>
            <div className="relative">
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-500 shadow-lg">
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  role="img"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <title>Pickup location</title>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" fill="currentColor" />
                </svg>
              </div>
              <MarkerLabel>Pickup</MarkerLabel>
            </div>
          </MarkerContent>
        </MapMarker>

        {/* Delivery pin - red */}
        <MapMarker
          latitude={data.deliveryLat}
          longitude={data.deliveryLng}
        >
          <MarkerContent>
            <div className="relative">
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-red-500 shadow-lg">
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  role="img"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <title>Delivery location</title>
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" fill="currentColor" />
                </svg>
              </div>
              <MarkerLabel>Delivery</MarkerLabel>
            </div>
          </MarkerContent>
        </MapMarker>

        {/* Driver marker - blue dot */}
        <MapMarker
          latitude={data.lat}
          longitude={data.lng}
        >
          <MarkerContent>
            <div className="relative">
              <div className="flex h-6 w-6 animate-pulse items-center justify-center rounded-full border-2 border-white bg-blue-500 shadow-lg">
                <div className="h-2.5 w-2.5 rounded-full bg-white" />
              </div>
              <MarkerLabel>Driver</MarkerLabel>
            </div>
          </MarkerContent>
        </MapMarker>

        {/* Route line: pickup -> driver -> delivery */}
        {routeCoords && (
          <MapRoute
            color="#6366f1"
            coordinates={routeCoords}
            dashArray={[4, 6]}
            opacity={0.6}
            width={2}
          />
        )}

        {/* Map controls */}
        <MapControls showZoom />
      </MapComponent>
    </div>
  );
}

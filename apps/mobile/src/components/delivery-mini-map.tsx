"use client";

import {
  Map as MaplibreMap,
  MapMarker,
} from "@pèlerin-apps/ui/components/ui/map";

interface DeliveryMiniMapProps {
  deliveryLat: number;
  deliveryLng: number;
  pickupLat: number;
  pickupLng: number;
}

export default function DeliveryMiniMap({
  pickupLat,
  pickupLng,
  deliveryLat,
  deliveryLng,
}: DeliveryMiniMapProps) {
  const centerLat = (pickupLat + deliveryLat) / 2;
  const centerLng = (pickupLng + deliveryLng) / 2;

  return (
    <div className="overflow-hidden rounded-xl border">
      <MaplibreMap
        center={[centerLng, centerLat]}
        className="h-48 w-full"
        zoom={14}
      >
        <MapMarker latitude={pickupLat} longitude={pickupLng}>
          <div className="flex h-8 items-center gap-1 rounded-full bg-green-600 px-2 font-medium text-white text-xs shadow">
            <div className="h-2 w-2 rounded-full bg-white" />
            Pickup
          </div>
        </MapMarker>

        <MapMarker latitude={deliveryLat} longitude={deliveryLng}>
          <div className="flex h-8 items-center gap-1 rounded-full bg-blue-600 px-2 font-medium text-white text-xs shadow">
            <div className="h-2 w-2 rounded-full bg-white" />
            Delivery
          </div>
        </MapMarker>
      </MaplibreMap>
    </div>
  );
}

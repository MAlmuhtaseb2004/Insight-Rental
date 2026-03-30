import React, { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker1x from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const defaultIcon = L.icon({
  iconRetinaUrl: marker2x,
  iconUrl: marker1x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function LeafletMap() {
  const center = [25.0, 45.0];

  // ADD / EDIT BRANCH MARKERS HERE:
  // position: [LATITUDE, LONGITUDE]
  const markers = useMemo(
    () => [
  { id: 1, position: [24.958202, 46.700779], label: "King Khalid International Airport (KKIA)" },
  { id: 2, position: [26.4693, 49.7920], label: "King Fahd International Airport (KFIA)" },
  { id: 3, position: [21.6836591, 39.1636748], label: "King Abdulaziz International Airport (KAIA)" },
  { id: 4, position: [24.4725, 39.7097], label: "Prince Mohammed Bin Abdulaziz Intl Airport (PMIA)" },
    ],
    []
  );

  return (
    <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-5">
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900">
          Our Branches
        </h2>
        <p className="mt-2 text-sm sm:text-base text-gray-500">
          Tap a marker to see the branch name.
        </p>
      </div>

      {}
      <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
        <div className="h-[260px] sm:h-[340px] md:h-[420px] w-full">
          <MapContainer
            center={center}
            zoom={window.innerWidth < 640 ? 5 : 6}
            scrollWheelZoom={false} 
            className="h-full w-full"
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {markers.map((m) => (
              <Marker key={m.id} position={m.position} icon={defaultIcon}>
                <Popup>{m.label}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      <div className="mt-3 text-center text-xs text-gray-400">
        Tip: Use two fingers to move the map on mobile.
      </div>
    </section>
  );
}

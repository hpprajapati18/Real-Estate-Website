import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';

const markerIcon = L.divIcon({
  className: 'custom-map-marker',
  html: '<span><i class="bi bi-house-fill"></i></span>',
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  popupAnchor: [0, -42],
});

export default function PropertyMap({ property }) {
  const coordinates = property.location?.coordinates || [72.5714, 23.0225];
  const position = [Number(coordinates[1]), Number(coordinates[0])];

  return (
    <MapContainer center={position} zoom={14} scrollWheelZoom={false} className="property-map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position} icon={markerIcon}>
        <Popup>
          <strong>{property.title}</strong><br />
          {property.location?.address}, {property.location?.city}
        </Popup>
      </Marker>
    </MapContainer>
  );
}

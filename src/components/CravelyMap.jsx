import { useEffect, useRef } from 'react';
import L from 'leaflet';
import './CravelyMap.css';

function createBrandIcon(type = 'delivery') {
  return L.divIcon({
    className: '',
    html: `<div class="cravely-pin ${type}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function CravelyMap({
  center,
  zoom = 15,
  height = '260px',
  interactive = true,
  onLocationSelect,
  secondaryPoint = null,
  hintText = '',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: false,
    });

    // Free OpenStreetMap tiles (zero API key required)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([center.lat, center.lng], {
      icon: createBrandIcon('delivery'),
      draggable: interactive && Boolean(onLocationSelect),
    }).addTo(map);

    if (interactive && onLocationSelect) {
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onLocationSelect({ lat: pos.lat, lng: pos.lng });
      });

      map.on('click', (e) => {
        marker.setLatLng(e.latlng);
        onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
      });
    }

    if (secondaryPoint) {
      L.marker([secondaryPoint.lat, secondaryPoint.lng], {
        icon: createBrandIcon('kitchen'),
      }).addTo(map);

      const routeLine = L.polyline(
        [
          [secondaryPoint.lat, secondaryPoint.lng],
          [center.lat, center.lng],
        ],
        {
          color: '#D5A17D',
          weight: 3,
          dashArray: '6, 8',
        }
      ).addTo(map);

      map.fitBounds(routeLine.getBounds(), { padding: [36, 36] });
    }

    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker || secondaryPoint) return;

    marker.setLatLng([center.lat, center.lng]);
    map.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom, secondaryPoint]);

  return (
    <div className="cravely-map-wrapper" style={{ height }}>
      <div ref={mapContainerRef} className="cravely-map-canvas" />
      {hintText && <div className="cravely-map-hint">{hintText}</div>}
    </div>
  );
}

export default CravelyMap;
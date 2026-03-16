import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default Leaflet marker icons not showing in React
import icon from "leaflet/dist/images/marker-icon.png";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
    iconUrl: icon,
    iconRetinaUrl: iconRetina,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Global queue to prevent Nominatim rate-limiting (1 request/sec max)
const geocodeCache = new Map();
const geocodeQueue = [];
let isGeocoding = false;

const processGeocodeQueue = async () => {
    if (isGeocoding || geocodeQueue.length === 0) return;
    isGeocoding = true;

    const { address, resolve, reject } = geocodeQueue.shift();

    try {
        if (geocodeCache.has(address)) {
            resolve(geocodeCache.get(address));
        } else {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
            
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }

            const data = await res.json();
            
            if (data && data.length > 0) {
                const coords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
                geocodeCache.set(address, coords);
                resolve(coords);
            } else {
                geocodeCache.set(address, null); // Cache the failure
                resolve(null);
            }
        }
    } catch (err) {
        reject(err);
    } finally {
        // Wait 1.1s before next request (Nominatim allows 1 req/sec)
        setTimeout(() => {
            isGeocoding = false;
            processGeocodeQueue();
        }, 1100);
    }
};

const getGeocode = (address) => {
    return new Promise((resolve, reject) => {
        if (geocodeCache.has(address)) {
            resolve(geocodeCache.get(address));
            return;
        }
        geocodeQueue.push({ address, resolve, reject });
        processGeocodeQueue();
    });
};

const MapBox = ({ address }) => {
    const [coordinates, setCoordinates] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!address) return;

        let isMounted = true;

        const geocodeAddress = async () => {
            try {
                const coords = await getGeocode(address);
                if (!isMounted) return;
                
                if (coords) {
                    setCoordinates(coords);
                } else {
                    setError("Location not found on map");
                }
            } catch (err) {
                console.error("Geocoding error:", err);
                if (isMounted) setError("Could not load map data (Rate Limit)");
            }
        };

        geocodeAddress();

        return () => {
            isMounted = false;
        };
    }, [address]);

    if (error) {
        return (
            <div className="p-3 bg-red-50 text-red-500 rounded-lg text-sm flex items-center gap-2">
                📍 {address} <span className="opacity-70">({error})</span>
            </div>
        );
    }

    if (!coordinates) {
        return (
            <div className="p-3 bg-gray-50 text-gray-500 rounded-lg text-sm animate-pulse flex items-center gap-2 border border-gray-100">
                <svg className="animate-spin h-4 w-4 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Loading map for {address}...</span>
            </div>
        );
    }

    return (
        <div className="w-full h-48 rounded-lg overflow-hidden border border-gray-200 shadow-sm relative z-0">
            <MapContainer center={coordinates} zoom={14} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={coordinates}>
                    <Popup>{address}</Popup>
                </Marker>
            </MapContainer>
        </div>
    );
};

export default MapBox;

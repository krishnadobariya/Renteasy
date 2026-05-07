import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../services/api';
import { IndianRupee, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapView = () => {
  const [properties, setProperties] = useState([]);
  const [userLocation, setUserLocation] = useState([19.0760, 72.8777]); // Default to Mumbai
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        fetchNearbyProperties(latitude, longitude);
      }, () => {
        fetchNearbyProperties(19.0760, 72.8777);
      });
    } else {
      fetchNearbyProperties(19.0760, 72.8777);
    }
  }, []);

  const fetchNearbyProperties = async (lat, lng) => {
    try {
      const { data } = await api.get(`/properties/nearby?lat=${lat}&lng=${lng}&radius=20`);
      setProperties(data);
    } catch (error) {
      console.error('Error fetching properties', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] w-full relative">
      <div className="absolute top-4 left-4 z-[1000] bg-white p-4 rounded-2xl shadow-xl border border-slate-100 max-w-xs">
        <h2 className="font-bold text-lg mb-1">Explore Nearby</h2>
        <p className="text-slate-500 text-sm mb-4">Showing {properties.length} properties within 20km of your location.</p>
        <button 
          onClick={() => navigator.geolocation.getCurrentPosition(p => fetchNearbyProperties(p.coords.latitude, p.coords.longitude))}
          className="w-full btn-secondary py-2 flex items-center justify-center gap-2 text-sm"
        >
          <Navigation className="w-4 h-4" /> Recenter Map
        </button>
      </div>

      <MapContainer center={userLocation} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {properties.map((property) => (
          <Marker 
            key={property._id} 
            position={[property.location.coordinates[1], property.location.coordinates[0]]}
          >
            <Popup className="property-popup">
              <div className="w-48">
                <img 
                  src={property.images[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'} 
                  className="w-full h-24 object-cover rounded-lg mb-2"
                  alt=""
                />
                <h4 className="font-bold text-slate-900 line-clamp-1">{property.title}</h4>
                <p className="text-primary-600 font-bold flex items-center mb-2">
                  <IndianRupee className="w-3 h-3" /> {property.price.toLocaleString('en-IN')}
                </p>
                <Link to={`/property/${property._id}`} className="block text-center bg-primary-600 text-white py-1.5 rounded-lg text-xs font-bold hover:bg-primary-700 transition-colors">
                  View Details
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;

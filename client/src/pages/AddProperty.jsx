import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, Upload, Plus, X, Loader2, Check, Navigation, Crosshair } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import axios from 'axios';
import api from '../services/api';
import toast from 'react-hot-toast';

const AddProperty = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    deposit: '',
    propertyType: '1BHK',
    furnished: 'semi-furnished',
    address: '',
    amenities: [],
    rules: {
      bachelorAllowed: true,
      petsAllowed: false,
      familyOnly: false
    },
    location: { type: 'Point', coordinates: [72.8777, 19.0760] }, // [lng, lat]
    images: []
  });
  const [newAmenity, setNewAmenity] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (editId) {
      const fetchProperty = async () => {
        try {
          const { data } = await api.get(`/properties/${editId}`);
          setFormData({
            title: data.title,
            description: data.description,
            price: data.price,
            deposit: data.deposit,
            propertyType: data.propertyType,
            furnished: data.furnished,
            address: data.address,
            amenities: data.amenities,
            rules: data.rules,
            location: data.location,
            images: data.images || []
          });
        } catch (error) {
          toast.error('Failed to fetch property details');
        }
      };
      fetchProperty();
    }
  }, [editId]);

  const reverseGeocode = async (lat, lng) => {
    try {
      const { data } = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      if (data && data.display_name) {
        setFormData(prev => ({ ...prev, address: data.display_name }));
      }
    } catch (error) {
      console.error('Reverse geocoding failed', error);
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      return toast.error('Geolocation is not supported by your browser');
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          location: { type: 'Point', coordinates: [longitude, latitude] }
        }));
        await reverseGeocode(latitude, longitude);
        setGeoLoading(false);
        toast.success('Location detected!');
      },
      (error) => {
        setGeoLoading(false);
        toast.error('Failed to get location. Please enable location permissions.');
      }
    );
  };

  const LocationMarker = () => {
    useMapEvents({
      async click(e) {
        setFormData(prev => ({ ...prev, location: { type: 'Point', coordinates: [e.latlng.lng, e.latlng.lat] } }));
        await reverseGeocode(e.latlng.lat, e.latlng.lng);
      },
    });
    return <Marker position={[formData.location.coordinates[1], formData.location.coordinates[0]]} />;
  };

  const MapUpdater = ({ center }) => {
    const map = useMap();
    useEffect(() => {
      map.setView(center, map.getZoom());
    }, [center]);
    return null;
  };

  const handleAmenityAdd = (e) => {
    if (e.key === 'Enter' && newAmenity.trim()) {
      e.preventDefault();
      setFormData({ ...formData, amenities: [...formData.amenities, newAmenity.trim()] });
      setNewAmenity('');
    }
  };

  const removeAmenity = (idx) => {
    const newAmenities = formData.amenities.filter((_, i) => i !== idx);
    setFormData({ ...formData, amenities: newAmenities });
  };

  const addImageUrl = () => {
    if (imageUrl && !formData.images.includes(imageUrl)) {
      setFormData({ ...formData, images: [...formData.images, imageUrl] });
      setImageUrl('');
    }
  };

  const removeImage = (idx) => {
    setFormData({ ...formData, images: formData.images.filter((_, i) => i !== idx) });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const uploadData = new FormData();
    files.forEach(file => uploadData.append('images', file));

    setUploading(true);
    try {
      const { data } = await api.post('/properties/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, images: [...prev.images, ...data.urls] }));
      toast.success('Images uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload images');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const dataToSubmit = { ...formData };

      // Add pending amenity if any
      if (newAmenity.trim()) {
        dataToSubmit.amenities = [...dataToSubmit.amenities, newAmenity.trim()];
      }
      
      if (dataToSubmit.images.length === 0) {
        dataToSubmit.images = ['https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'];
      }
      
      if (editId) {
        await api.put(`/properties/${editId}`, dataToSubmit);
        toast.success('Property updated successfully!');
      } else {
        await api.post('/properties', dataToSubmit);
        toast.success('Property listed successfully!');
      }
      navigate('/owner-dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-slate-900">{editId ? 'Edit Property' : 'List Your Property'}</h1>
        <p className="text-slate-500 mt-2">{editId ? 'Update your property details' : 'Fill in the details to reach thousands of potential tenants'}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Basic Info */}
        <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Property Title</label>
              <input 
                type="text" required className="input-field" placeholder="e.g. Modern 2BHK in South Mumbai"
                value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div className="col-span-full">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
              <textarea 
                rows="4" required className="input-field" placeholder="Describe your property, nearby landmarks, etc."
                value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Monthly Rent (₹)</label>
              <input 
                type="number" required className="input-field" placeholder="25000"
                value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Security Deposit (₹)</label>
              <input 
                type="number" required className="input-field" placeholder="75000"
                value={formData.deposit} onChange={(e) => setFormData({...formData, deposit: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Property Type</label>
              <select 
                className="input-field"
                value={formData.propertyType} onChange={(e) => setFormData({...formData, propertyType: e.target.value})}
              >
                <option value="1BHK">1BHK</option>
                <option value="2BHK">2BHK</option>
                <option value="3BHK">3BHK</option>
                <option value="PG">PG</option>
                <option value="Room">Room</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Furnishing</label>
              <select 
                className="input-field"
                value={formData.furnished} onChange={(e) => setFormData({...formData, furnished: e.target.value})}
              >
                <option value="furnished">Furnished</option>
                <option value="semi-furnished">Semi-Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </div>
          </div>
        </section>

        {/* Images Section */}
        <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="text-xl font-bold text-slate-900">Property Images</h3>
            <span className="text-xs text-slate-400">Upload up to 10 photos</span>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center gap-4 hover:border-primary-500 hover:bg-primary-50/50 transition-all cursor-pointer group relative overflow-hidden">
                {uploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
                    <span className="text-sm font-bold text-primary-600">Uploading...</span>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-600 group-hover:scale-110 transition-transform">
                      <Upload className="w-8 h-8" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-slate-900">Click to upload photos</p>
                      <p className="text-xs text-slate-400 mt-1">PNG, JPG or WebP (Max 5MB each)</p>
                    </div>
                  </>
                )}
                <input 
                  type="file" multiple accept="image/*" 
                  className="hidden" onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>

              <div className="bg-slate-50 rounded-3xl p-6 flex flex-col justify-center">
                <h4 className="font-bold text-slate-900 mb-2">Tips for better photos:</h4>
                <ul className="text-sm text-slate-500 space-y-2">
                  <li className="flex items-center gap-2 italic">• Use natural lighting</li>
                  <li className="flex items-center gap-2 italic">• Capture every room</li>
                  <li className="flex items-center gap-2 italic">• Show the surrounding area</li>
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {formData.images?.map((url, idx) => (
                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden group shadow-sm border border-slate-100">
                  <img src={url} className="w-full h-full object-cover" alt="" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      type="button" onClick={() => removeImage(idx)}
                      className="p-2 bg-white text-red-500 rounded-full hover:bg-red-50 transition-colors shadow-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Location Section */}
        <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">Location Details</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <textarea 
                  rows="2" required className="input-field pl-11" placeholder="Flat No, Building Name, Area, City"
                  value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})}
                ></textarea>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-700">Pin on Map (Click to set location)</label>
                <button 
                  type="button" 
                  onClick={handleGetCurrentLocation}
                  disabled={geoLoading}
                  className="text-xs font-bold text-primary-600 flex items-center gap-1 hover:underline"
                >
                  {geoLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Crosshair className="w-3 h-3" />}
                  Use Current Location
                </button>
              </div>
              <div className="h-80 rounded-2xl overflow-hidden border border-slate-200 relative">
                <MapContainer center={[19.0760, 72.8777]} zoom={11} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <LocationMarker />
                  <MapUpdater center={[formData.location.coordinates[1], formData.location.coordinates[0]]} />
                </MapContainer>
              </div>
              <p className="text-xs text-slate-400 mt-2">Coordinates: {formData.location.coordinates[1].toFixed(4)}, {formData.location.coordinates[0].toFixed(4)}</p>
            </div>
          </div>
        </section>

        {/* Amenities & Rules */}
        <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-6">Amenities</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {formData.amenities?.map((item, idx) => (
                <span key={idx} className="bg-primary-50 text-primary-700 px-3 py-1.5 rounded-lg flex items-center gap-2 font-medium">
                  {item} <X className="w-4 h-4 cursor-pointer" onClick={() => removeAmenity(idx)} />
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input 
                type="text" className="input-field" placeholder="Type amenity (e.g. WiFi, Parking, AC)"
                value={newAmenity} onChange={(e) => setNewAmenity(e.target.value)} onKeyDown={handleAmenityAdd}
              />
              <button 
                type="button"
                onClick={() => {
                  if (newAmenity.trim()) {
                    setFormData({ ...formData, amenities: [...formData.amenities, newAmenity.trim()] });
                    setNewAmenity('');
                  }
                }}
                className="btn-secondary px-6"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-6">House Rules</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(formData.rules).map(([key, val]) => (
                <button
                  key={key} type="button"
                  onClick={() => setFormData({ ...formData, rules: { ...formData.rules, [key]: !val } })}
                  className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between font-semibold ${val ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-slate-100 bg-slate-50 text-slate-500'}`}
                >
                  <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  {val && <Check className="w-5 h-5" />}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary px-10">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary px-10 flex items-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editId ? 'Update Property' : 'Publish Property')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProperty;

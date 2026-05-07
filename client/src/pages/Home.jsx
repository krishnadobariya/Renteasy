import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, ArrowRight } from 'lucide-react';
import PropertyCard from '../components/PropertyCard';
import api from '../services/api';
import { motion } from 'framer-motion';

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    propertyType: '',
    minPrice: '',
    maxPrice: '',
    bachelorAllowed: '',
    search: ''
  });
  const [searchInput, setSearchInput] = useState('');

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/properties?${query}`);
      setProperties(data);
    } catch (error) {
      console.error('Error fetching properties', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, search: searchInput }));
  };

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
            className="w-full h-full object-cover brightness-50"
            alt="Hero Background"
          />
        </div>
        
        <div className="relative z-10 max-w-4xl w-full px-4 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-bold text-white mb-6"
          >
            Find Your Next Perfect Home <br />
            <span className="text-primary-400">Without Brokers</span>
          </motion.h1>
          
          <motion.form 
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2"
          >
            <div className="flex-grow flex items-center px-4 border-r border-slate-100">
              <Search className="w-5 h-5 text-slate-400 mr-3" />
              <input 
                type="text" 
                placeholder="Search by location or property name..." 
                className="w-full py-3 focus:outline-none"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary py-3 px-8 flex items-center justify-center gap-2">
              Search <ArrowRight className="w-5 h-5" />
            </button>
          </motion.form>
        </div>
      </section>

      {/* Filters Section */}
      <section className="max-w-7xl mx-auto px-4 -mt-8 relative z-20">
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Property Type</label>
            <select 
              className="input-field py-2"
              value={filters.propertyType}
              onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="1BHK">1BHK</option>
              <option value="2BHK">2BHK</option>
              <option value="3BHK">3BHK</option>
              <option value="PG">PG</option>
              <option value="Room">Room</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Min Price</label>
            <input 
              type="number" 
              placeholder="Min ₹" 
              className="input-field py-2"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Max Price</label>
            <input 
              type="number" 
              placeholder="Max ₹" 
              className="input-field py-2"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <button 
              onClick={() => {
                setFilters({ propertyType: '', minPrice: '', maxPrice: '', bachelorAllowed: '', search: '' });
                setSearchInput('');
              }}
              className="btn-secondary w-full py-2 flex items-center justify-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" /> Reset Filters
            </button>
          </div>
        </div>
      </section>

      {/* Property Listings */}
      <section className="max-w-7xl mx-auto px-4 mt-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Nearby Properties</h2>
            <p className="text-slate-500 mt-1">Discover verified rental homes in your area</p>
          </div>
          <Link to="/map" className="text-primary-600 font-semibold hover:underline flex items-center gap-1">
            View on Map <MapPin className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="card h-[400px] animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
            {properties.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <p className="text-slate-500 text-lg">No properties found matching your filters.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;

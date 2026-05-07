import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, IndianRupee, Home, ShieldCheck, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const PropertyCard = ({ property }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    const checkWishlist = async () => {
      try {
        const { data } = await api.get('/wishlist');
        setIsWishlisted(data.some(item => item.propertyId._id === property._id));
      } catch (error) {
        // Not logged in or error
      }
    };
    if (user) checkWishlist();
  }, [user, property._id]);

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${property._id}`);
        setIsWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlist', { propertyId: property._id });
        setIsWishlisted(true);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="card group"
    >
      <div className="relative h-64 overflow-hidden">
        <img 
          src={property.images[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          alt={property.title}
        />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary-600 shadow-sm">
            {property.propertyType}
          </span>
          {property.isVerified && (
            <span className="bg-green-500/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Verified
            </span>
          )}
        </div>
        <button 
          onClick={handleWishlist}
          className={`absolute top-4 right-4 p-2 backdrop-blur-sm rounded-full transition-colors shadow-sm ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-400 hover:text-red-500'}`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-slate-900 line-clamp-1">{property.title}</h3>
          <div className="flex items-center text-primary-600 font-bold text-lg">
            <IndianRupee className="w-4 h-4" />
            <span>{property.price.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex items-center text-slate-500 text-sm mb-4">
          <MapPin className="w-4 h-4 mr-1 text-slate-400" />
          <span className="line-clamp-1">{property.address}</span>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
            <Home className="w-3 h-3" /> {property.furnished}
          </div>
          {property.amenities.slice(0, 3).map((amenity, i) => (
            <div key={i} className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-1 rounded-md border border-primary-100">
              {amenity}
            </div>
          ))}
          {property.amenities.length > 3 && (
            <div className="text-[10px] font-bold text-slate-400 self-center">
              +{property.amenities.length - 3} more
            </div>
          )}
        </div>

        <Link to={`/property/${property._id}`} className="btn-primary w-full inline-flex items-center justify-center gap-2">
          View Details
        </Link>
      </div>
    </motion.div>
  );
};

export default PropertyCard;

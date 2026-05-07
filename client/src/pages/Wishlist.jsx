import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import { Heart, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

const Wishlist = () => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await api.get('/wishlist');
        setWishlist(data.map(item => item.propertyId));
      } catch (error) {
        console.error('Failed to load wishlist');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchWishlist();
  }, [user]);

  if (!user) return (
    <div className="h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4">
      <div className="text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="w-10 h-10 text-slate-300" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Login to see your wishlist</h2>
        <p className="text-slate-500 mb-8">Save properties you like and view them later</p>
        <Link to="/login" className="btn-primary">Sign In Now</Link>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-slate-900">Your Wishlist</h1>
        <p className="text-slate-500 mt-2">Properties you've saved for later</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => <div key={i} className="card h-[400px] animate-pulse bg-slate-100" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {wishlist.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
          {wishlist.length === 0 && (
            <div className="py-20 text-center bg-white rounded-3xl border border-slate-100">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Your wishlist is empty</h3>
              <p className="text-slate-500 mt-2 mb-8">Start exploring properties and save the ones you love</p>
              <Link to="/" className="btn-primary">Explore Properties</Link>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Wishlist;

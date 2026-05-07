import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Map as MapIcon, Heart, MessageSquare, User, LogOut, PlusSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 glass border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-primary-600 p-2 rounded-lg group-hover:rotate-12 transition-transform">
              <Home className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-800">
              RentEase
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-slate-600 font-medium">
            <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
            <Link to="/map" className="hover:text-primary-600 transition-colors flex items-center gap-1">
              <MapIcon className="w-4 h-4" /> Map View
            </Link>
            {user && (
              <>
                <Link to="/wishlist" className="hover:text-primary-600 transition-colors flex items-center gap-1">
                  <Heart className="w-4 h-4" /> Wishlist
                </Link>
                <Link to="/chat" className="hover:text-primary-600 transition-colors flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" /> Messages
                </Link>
                <Link to={user.role === 'owner' ? '/owner-dashboard' : '/dashboard'} className="hover:text-primary-600 transition-colors">Dashboard</Link>
                {user.role === 'owner' && (
                  <Link to="/add-property" className="hover:text-primary-600 transition-colors flex items-center gap-1">
                    <PlusSquare className="w-4 h-4" /> List Property
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full transition-colors">
                  <User className="w-4 h-4 text-slate-600" />
                  <span className="text-sm font-semibold">{user.name}</span>
                </Link>
                <button onClick={logout} className="p-2 text-slate-500 hover:text-red-500 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium px-4 py-2">Login</Link>
                <Link to="/register" className="btn-primary">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

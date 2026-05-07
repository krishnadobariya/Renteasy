import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Calendar, Clock, CheckCircle, XCircle, MapPin, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import ChatList from '../components/ChatList';

const UserDashboard = () => {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [visitsRes, wishlistRes] = await Promise.all([
          api.get('/visits'),
          api.get('/wishlist')
        ]);
        setVisits(visitsRes.data);
        setWishlistCount(wishlistRes.data.length);
      } catch (error) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">My Dashboard</h1>
          <p className="text-slate-500 mt-2">Manage your visit requests and saved properties</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Visit Requests */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-2xl font-bold text-slate-900">Site Visits</h3>
          
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(i => <div key={i} className="h-32 bg-slate-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-4">
              {visits.map((visit) => (
                <div key={visit._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                      <img src="https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" className="w-full h-full object-cover" alt="" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{visit.propertyId?.title}</h4>
                      <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5" /> {visit.propertyId?.address}
                      </p>
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg border border-primary-100">
                          <Calendar className="w-3.5 h-3.5" /> {new Date(visit.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                      visit.status === 'approved' ? 'bg-green-50 text-green-700' : 
                      visit.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {visit.status === 'approved' ? <CheckCircle className="w-3.5 h-3.5" /> : 
                       visit.status === 'rejected' ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                      {visit.status}
                    </span>
                    <p className="text-slate-400 text-xs">Requested on {new Date(visit.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
              {visits.length === 0 && (
                <div className="py-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-slate-400">No visit requests yet.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-primary-600 flex items-center justify-center text-3xl font-bold mb-4">
                {user?.name[0]}
              </div>
              <h3 className="text-xl font-bold">{user?.name}</h3>
              <p className="text-slate-400 text-sm">{user?.email}</p>
              <span className="mt-4 px-4 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-widest">{user?.role}</span>
            </div>

            <div className="space-y-4 pt-8 border-t border-white/10">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Visits</span>
                <span className="font-bold">{visits.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Saved Homes</span>
                <span className="font-bold">{wishlistCount}</span>
              </div>
            </div>

            <div className="mt-12">
              <ChatList />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

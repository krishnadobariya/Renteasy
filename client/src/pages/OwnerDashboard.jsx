import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { Calendar, Users, Home, TrendingUp, Check, X, Eye, Trash2, CheckSquare, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import ChatList from '../components/ChatList';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const { emit } = useSocket();
  const [properties, setProperties] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propsRes, visitsRes] = await Promise.all([
          api.get('/properties'),
          api.get('/visits')
        ]);
        setProperties(propsRes.data.filter(p => p.ownerId._id === user._id));
        setVisits(visitsRes.data);
      } catch (error) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const handleVisitStatus = async (id, status) => {
    try {
      await api.put(`/visits/${id}`, { status });
      
      const visit = visits.find(v => v._id === id);
      if (visit) {
        emit('visit_update', {
          userId: visit.userId._id,
          status,
          propertyId: visit.propertyId._id
        });
      }

      toast.success(`Visit ${status}`);
      setVisits(visits.map(v => v._id === id ? { ...v, status } : v));
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDeleteProperty = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Property deleted');
      setProperties(properties.filter(p => p._id !== id));
    } catch (error) {
      toast.error('Failed to delete property');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'available' ? 'rented' : 'available';
    try {
      await api.put(`/properties/${id}`, { status: newStatus });
      toast.success(`Property marked as ${newStatus}`);
      setProperties(properties.map(p => p._id === id ? { ...p, status: newStatus } : p));
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const stats = [
    { label: 'Total Properties', value: properties.length, icon: Home, color: 'bg-blue-500' },
    { label: 'Total Visits', value: visits.length, icon: Calendar, color: 'bg-purple-500' },
    { label: 'Pending Inquiries', value: visits.filter(v => v.status === 'pending').length, icon: Users, color: 'bg-amber-500' },
    { label: 'Property Views', value: properties.reduce((acc, p) => acc + (p.views || 0), 0), icon: Eye, color: 'bg-green-500' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-slate-900">Owner Dashboard</h1>
          <p className="text-slate-500 mt-2">Manage your listings and incoming visit requests</p>
        </div>
        <Link to="/add-property" className="btn-primary flex items-center gap-2">
          <Home className="w-5 h-5" /> Add New Property
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-white mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-slate-500 text-sm font-semibold">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-2xl font-bold text-slate-900">Manage Visit Requests</h3>
          <div className="space-y-4">
            {visits.map((visit) => (
              <div key={visit._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold text-slate-400">
                    {visit.userId?.name[0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{visit.userId?.name}</h4>
                    <p className="text-slate-500 text-sm">Interested in: {visit.propertyId?.title}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs font-bold text-slate-400 uppercase">Requested For:</span>
                      <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg">
                        {new Date(visit.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                </div>

                {visit.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button onClick={() => handleVisitStatus(visit._id, 'rejected')} className="p-3 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                    <button onClick={() => handleVisitStatus(visit._id, 'approved')} className="p-3 rounded-xl bg-green-500 text-white hover:bg-green-600 transition-colors shadow-lg shadow-green-200">
                      <Check className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    visit.status === 'approved' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                  }`}>
                    {visit.status}
                  </span>
                )}
              </div>
            ))}
            {visits.length === 0 && (
              <div className="py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400">No visit requests yet.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <h3 className="text-2xl font-bold text-slate-900">My Listings</h3>
          <div className="space-y-4">
            {properties.map((prop) => (
              <div key={prop._id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-4">
                <img src={prop.images[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'} className="w-20 h-20 rounded-xl object-cover" alt="" />
                <div className="flex-grow overflow-hidden">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-900 truncate">{prop.title}</h4>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleToggleStatus(prop._id, prop.status)}
                        className={`p-1.5 rounded-lg transition-colors ${prop.status === 'available' ? 'text-green-600 hover:bg-green-50' : 'text-amber-600 hover:bg-amber-50'}`}
                        title={prop.status === 'available' ? 'Mark as Rented' : 'Mark as Available'}
                      >
                        {prop.status === 'available' ? <CheckSquare className="w-4 h-4" /> : <RefreshCw className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => handleDeleteProperty(prop._id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Property"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-primary-600 font-bold text-sm">₹{prop.price.toLocaleString('en-IN')}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${prop.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {prop.status}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {prop.views} views
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {properties.length === 0 && (
              <div className="py-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-400 text-sm">You haven't listed any properties yet.</p>
              </div>
            )}
          </div>

          <div className="mt-12">
            <ChatList />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;

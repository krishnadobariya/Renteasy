import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, IndianRupee, Home, ShieldCheck, Heart, MessageSquare, Calendar, ChevronLeft, Check, X, Share2, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

const PropertyDetails = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [visitDate, setVisitDate] = useState('');
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const { user } = useAuth();
  const { emit } = useSocket();
  const navigate = useNavigate();
  const fetchedIdRef = useRef(null);

  useEffect(() => {
    if (fetchedIdRef.current === id) return;
    fetchedIdRef.current = id;
    
    const fetchData = async () => {
      try {
        const [propRes, revRes] = await Promise.all([
          api.get(`/properties/${id}`),
          api.get(`/reviews/${id}`)
        ]);
        setProperty(propRes.data);
        setReviews(revRes.data);
      } catch (error) {
        toast.error('Property not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post('/reviews', { ...newReview, propertyId: id });
      setReviews([{ ...data, userId: { name: user.name } }, ...reviews]);
      setNewReview({ rating: 5, comment: '' });
      toast.success('Review added!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add review');
    }
  };

  const handleBookVisit = async () => {
    if (!user) return navigate('/login');
    if (!visitDate) return toast.error('Please select a preferred date and time');
    
    try {
      await api.post('/visits', { propertyId: id, date: visitDate });
      
      emit('visit_request', {
        ownerId: property.ownerId._id,
        propertyId: id,
        userId: user._id,
        date: visitDate
      });

      toast.success('Visit request sent successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book visit');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: property.title,
      text: `Check out this property on RentEase: ${property.title}`,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div></div>;

  const isOwner = user?._id === property.ownerId._id;

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-600 hover:text-primary-600 font-medium">
            <ChevronLeft className="w-5 h-5" /> Back to Listings
          </button>
          <div className="flex items-center gap-4">
            <button className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
              <Heart className="w-5 h-5 text-slate-400" />
            </button>
            <button onClick={handleShare} className="btn-primary flex items-center gap-2">
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Images and Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery */}
            <div className="space-y-4">
              <div className="aspect-video rounded-3xl overflow-hidden border border-slate-100 shadow-sm bg-slate-100">
                <img 
                  src={property.images[selectedImage] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'} 
                  className="w-full h-full object-cover"
                  alt={property.title}
                />
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {property.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-primary-600 scale-95' : 'border-transparent opacity-60'}`}
                  >
                    <img src={img} className="w-full h-full object-cover" alt="" />
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                      {property.propertyType}
                    </span>
                    {property.isVerified && (
                      <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified Listing
                      </span>
                    )}
                  </div>
                  <h1 className="text-4xl font-bold text-slate-900 mb-2">{property.title}</h1>
                  <p className="flex items-center text-slate-500 font-medium">
                    <MapPin className="w-5 h-5 mr-1.5 text-primary-500" />
                    {property.address}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-slate-100 mb-8">
                <div>
                  <p className="text-slate-400 text-sm mb-1 uppercase font-bold tracking-tight">Rent</p>
                  <p className="text-2xl font-bold text-primary-600 flex items-center">
                    <IndianRupee className="w-5 h-5" /> {property.price.toLocaleString('en-IN')}
                    <span className="text-slate-400 text-sm font-normal ml-1">/mo</span>
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1 uppercase font-bold tracking-tight">Deposit</p>
                  <p className="text-2xl font-bold text-slate-900 flex items-center">
                    <IndianRupee className="w-5 h-5" /> {property.deposit.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1 uppercase font-bold tracking-tight">Furnishing</p>
                  <p className="text-lg font-semibold text-slate-900">{property.furnished}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1 uppercase font-bold tracking-tight">Status</p>
                  <p className="text-lg font-semibold text-green-600 capitalize">{property.status}</p>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-slate-900">About this property</h3>
                <p className="text-slate-600 leading-relaxed text-lg">
                  {property.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-6">Amenities</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {property.amenities.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-slate-600 font-medium">
                        <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-6">House Rules</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Bachelors Allowed</span>
                      {property.rules.bachelorAllowed ? <Check className="text-green-500" /> : <X className="text-red-500" />}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Pets Allowed</span>
                      {property.rules.petsAllowed ? <Check className="text-green-500" /> : <X className="text-red-500" />}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600">Family Only</span>
                      {property.rules.familyOnly ? <Check className="text-green-500" /> : <X className="text-red-500" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reviews Section */}
              <div className="mt-16 space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-slate-900">User Reviews ({reviews.length})</h3>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500 fill-current" />
                    <span className="font-bold text-xl">
                      {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 'New'}
                    </span>
                  </div>
                </div>

                {!isOwner && user && !reviews.some(r => r.userId?._id === user._id) && (
                  <form onSubmit={handleAddReview} className="bg-slate-50 p-6 rounded-2xl space-y-4">
                    <h4 className="font-bold text-slate-900">Write a Review</h4>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} type="button" 
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                        >
                          <Star className={`w-6 h-6 ${newReview.rating >= star ? 'text-amber-500 fill-current' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                    <textarea 
                      className="input-field" rows="3" placeholder="Share your experience..."
                      value={newReview.comment} onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      required
                    ></textarea>
                    <button type="submit" className="btn-primary py-2 px-6">Submit Review</button>
                  </form>
                )}

                <div className="space-y-6">
                  {reviews.map((review, idx) => (
                    <div key={idx} className="border-b border-slate-100 pb-6">
                      <div className="flex justify-between mb-2">
                        <h5 className="font-bold text-slate-900">{review.userId?.name}</h5>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star key={star} className={`w-3.5 h-3.5 ${review.rating >= star ? 'text-amber-500 fill-current' : 'text-slate-200'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
                      <p className="text-[10px] text-slate-400 mt-2 uppercase font-bold tracking-widest">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  ))}
                  {reviews.length === 0 && (
                    <p className="text-slate-400 text-center py-8">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-40 space-y-6">
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl">
                <div className="mb-8">
                  <p className="text-slate-400 font-bold uppercase text-xs mb-1">Managed By</p>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl">
                      {property.ownerId.name[0]}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{property.ownerId.name}</h4>
                      <p className="text-slate-500 text-sm">Property Owner {isOwner && '(You)'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {!isOwner ? (
                    <>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                          <Calendar className="w-4 h-4" /> Select Visit Date & Time
                        </label>
                        <input 
                          type="datetime-local" 
                          className="input-field"
                          value={visitDate}
                          onChange={(e) => setVisitDate(e.target.value)}
                        />
                      </div>
                      <div className="space-y-3">
                        <button 
                          onClick={() => navigate(`/chat/${property.ownerId._id}`)}
                          className="w-full btn-secondary flex items-center justify-center gap-2 py-4"
                        >
                          <MessageSquare className="w-5 h-5" /> Chat with Owner
                        </button>
                        <button 
                          onClick={handleBookVisit}
                          className="w-full btn-primary flex items-center justify-center gap-2 py-4 shadow-lg shadow-primary-100"
                        >
                          <Calendar className="w-5 h-5" /> Schedule Site Visit
                        </button>
                      </div>
                    </>
                  ) : (
                    <button 
                      onClick={() => navigate(`/add-property?edit=${property._id}`)}
                      className="w-full btn-primary flex items-center justify-center gap-2 py-4"
                    >
                      Edit My Property
                    </button>
                  )}
                </div>

                <p className="text-center text-slate-400 text-xs mt-6">
                  Zero brokerage. Direct connection with owner.
                </p>
              </div>

              {/* Stats Card */}
              <div className="bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative">
                <div className="relative z-10">
                  <h4 className="font-bold mb-4">Property Insights</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-400 text-xs font-bold uppercase mb-1">Views</p>
                      <p className="text-2xl font-bold">{property.views}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs font-bold uppercase mb-1">Inquiries</p>
                      <p className="text-2xl font-bold">{property.inquiryCount || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary-600 rounded-full blur-3xl opacity-20"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { MessageSquare, Clock } from 'lucide-react';

const ChatList = () => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const { data } = await api.get('/chats');
        setChats(data);
      } catch (error) {
        console.error('Failed to load chats');
      } finally {
        setLoading(false);
      }
    };
    fetchChats();
  }, []);

  if (loading) return <div className="animate-pulse space-y-4">{[1, 2].map(i => <div key={i} className="h-16 bg-slate-100 rounded-2xl" />)}</div>;

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-primary-600" /> Recent Chats
      </h3>
      {chats.map((chat) => (
        <Link 
          key={chat.user._id} 
          to={`/chat/${chat.user._id}`}
          className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg group-hover:bg-primary-600 group-hover:text-white transition-colors">
            {chat.user.name[0]}
          </div>
          <div className="flex-grow min-w-0">
            <div className="flex justify-between items-center mb-1">
              <h4 className="font-bold text-slate-900 truncate">{chat.user.name}</h4>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-slate-500 text-sm truncate">{chat.lastMessage}</p>
          </div>
        </Link>
      ))}
      {chats.length === 0 && (
        <p className="text-center text-slate-400 py-8 text-sm">No active conversations.</p>
      )}
    </div>
  );
};

export default ChatList;

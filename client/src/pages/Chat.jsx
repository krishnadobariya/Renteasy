import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import api from '../services/api';
import { Send, User, ChevronLeft, Phone, Search, MoreVertical, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Chat = () => {
  const { otherUserId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState(null);
  const [chatList, setChatList] = useState([]);
  const socketRef = useRef();
  const scrollRef = useRef();

  useEffect(() => {
    // Fetch chat list (sidebar contacts)
    const fetchChatList = async () => {
      try {
        const { data } = await api.get('/chats');
        setChatList(data);
      } catch (error) {
        console.error('Error fetching chat list');
      }
    };
    fetchChatList();

    // Fetch conversation if otherUserId exists
    if (otherUserId) {
      const fetchConversation = async () => {
        try {
          const [msgRes, userRes] = await Promise.all([
            api.get(`/chats/${otherUserId}`),
            api.get(`/auth/user/${otherUserId}`),
            api.put(`/chats/${otherUserId}/read`) // Explicitly mark as read
          ]);
          setMessages(msgRes.data);
          setOtherUser(userRes.data);
          // Clear locally in sidebar
          setChatList(prev => prev.map(c => c.user._id === otherUserId ? { ...c, unreadCount: 0 } : c));
        } catch (error) {
          console.error('Error fetching conversation');
        }
      };
      fetchConversation();
    }

    // Initialize socket
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    socketRef.current = io(socketUrl);
    socketRef.current.emit('join_room', user._id);

    socketRef.current.on('receive_message', (data) => {
      if (data.senderId === otherUserId) {
        setMessages((prev) => [...prev, data]);
        // Immediately mark as read if we are in the chat
        api.put(`/chats/${otherUserId}/read`);
        setChatList(prev => prev.map(c => c.user._id === otherUserId ? { ...c, unreadCount: 0 } : c));
      } else {
        // Refresh chat list to show unread badge for other users
        fetchChatList();
      }
    });

    return () => socketRef.current.disconnect();
  }, [otherUserId, user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      senderId: user._id,
      receiverId: otherUserId,
      message: newMessage,
      timestamp: new Date()
    };

    try {
      await api.post('/chats', messageData);
      socketRef.current.emit('send_message', messageData);
      setMessages((prev) => [...prev, messageData]);
      setNewMessage('');
      
      // Update chat list locally to show latest message immediately
      setChatList(prev => {
        const index = prev.findIndex(c => c.user._id === otherUserId);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = { ...updated[index], lastMessage: newMessage, timestamp: new Date() };
          return updated;
        }
        return prev;
      });
    } catch (error) {
      console.error('Failed to send message');
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-64px)] flex bg-white shadow-2xl overflow-hidden border-x border-slate-100">
      {/* Left Sidebar: Contacts */}
      <div className={`w-full md:w-80 flex-shrink-0 border-r border-slate-100 bg-white flex flex-col ${otherUserId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-slate-50 bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" placeholder="Search chats..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>
        <div className="flex-grow overflow-y-auto">
          {chatList.map((chat) => (
            <button
              key={chat.user._id}
              onClick={() => {
                navigate(`/chat/${chat.user._id}`);
                setChatList(prev => prev.map(c => c.user._id === chat.user._id ? { ...c, unreadCount: 0 } : c));
              }}
              className={`w-full p-4 flex items-center gap-4 hover:bg-slate-50 transition-all border-b border-slate-50 ${otherUserId === chat.user._id ? 'bg-primary-50/50 border-r-4 border-r-primary-600' : ''}`}
            >
              <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg">
                {chat.user.name[0]}
              </div>
              <div className="flex-grow text-left overflow-hidden">
                <div className="flex justify-between items-center mb-0.5">
                  <h4 className="font-bold text-slate-900 truncate">{chat.user.name}</h4>
                  <span className="text-[10px] text-slate-400">
                    {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-slate-500 truncate flex-grow">{chat.lastMessage}</p>
                  {chat.unreadCount > 0 && otherUserId !== chat.user._id && (
                    <span className="bg-primary-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ml-2">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
          {chatList.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-sm">No conversations yet</div>
          )}
        </div>
      </div>

      {/* Right Column: Chat Window */}
      <div className={`flex-grow flex flex-col bg-slate-50/30 ${!otherUserId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
        {otherUserId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => navigate('/chat')} className="p-2 hover:bg-slate-100 rounded-full transition-colors md:hidden">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold shadow-lg">
                  {otherUser?.name?.[0] || 'O'}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm md:text-base">{otherUser?.name || 'Loading...'}</h3>
                  <p className="text-green-500 text-[10px] md:text-xs font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 bg-pattern">
              <div className="text-center mb-8">
                <span className="px-3 py-1 bg-white/50 backdrop-blur-sm rounded-full text-[10px] text-slate-400 font-bold uppercase tracking-widest border border-slate-100">
                  Secure End-to-End Encryption
                </span>
              </div>
              <AnimatePresence initial={false}>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`flex ${msg.senderId === user._id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] md:max-w-[70%] p-3 md:p-4 rounded-2xl shadow-sm relative ${
                      msg.senderId === user._id 
                        ? 'bg-primary-600 text-white rounded-br-none' 
                        : 'bg-white text-slate-800 rounded-bl-none border border-slate-100'
                    }`}>
                      <p className="text-sm md:text-base leading-relaxed">{msg.message}</p>
                      <p className={`text-[10px] mt-1 text-right opacity-70 ${msg.senderId === user._id ? 'text-white' : 'text-slate-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={scrollRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 bg-white border-t border-slate-100">
              <form onSubmit={handleSendMessage} className="flex gap-2 md:gap-4 items-center">
                <input 
                  type="text" 
                  className="flex-grow py-3 px-4 md:py-4 md:px-6 bg-slate-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none"
                  placeholder="Write a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" className="p-3 md:p-4 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 active:scale-95">
                  <Send className="w-5 h-5 md:w-6 h-6" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="text-center p-8">
            <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-10 h-10 text-primary-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Your Messaging Center</h3>
            <p className="text-slate-500 max-w-xs mx-auto">Select a conversation from the list to start chatting with owners or tenants.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;

import { createContext, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef();

  useEffect(() => {
    if (user) {
      socketRef.current = io('http://localhost:5000');
      socketRef.current.emit('join_room', user._id);

      socketRef.current.on('notification', (data) => {
        toast.success(data.message, {
          duration: 4000,
          icon: '🔔',
        });
      });

      socketRef.current.on('receive_message', (data) => {
        // Only show toast if not on chat page (ideal logic would check current path)
        if (window.location.pathname !== `/chat/${data.senderId}`) {
          toast(data.message, {
            duration: 3000,
            icon: '💬',
          });
        }
      });

      return () => socketRef.current.disconnect();
    }
  }, [user]);

  const emit = (event, data) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  };

  return (
    <SocketContext.Provider value={{ emit }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);

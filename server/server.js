require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes (to be added)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/properties', require('./routes/propertyRoutes'));
app.use('/api/visits', require('./routes/visitRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/chats', require('./routes/chatRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));

// Socket.io connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined room`);
  });

  socket.on('send_message', (data) => {
    // data: { senderId, receiverId, message }
    io.to(data.receiverId).emit('receive_message', data);
  });

  socket.on('visit_request', (data) => {
    // data: { ownerId, propertyId, userId, date }
    io.to(data.ownerId).emit('notification', {
      type: 'visit_request',
      message: 'New visit request received!',
      data
    });
  });

  socket.on('visit_update', (data) => {
    // data: { userId, status, propertyId }
    io.to(data.userId).emit('notification', {
      type: 'visit_update',
      message: `Your visit request has been ${data.status}`,
      data
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(err.errors).map(val => val.message).join(', ')
    });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.toString() : {}
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

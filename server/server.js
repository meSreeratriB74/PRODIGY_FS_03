require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Message = require('./models/Message');
const User = require('./models/User');

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));

// --- Routes ---
const authRoutes = require('./routes/auth');
const roomsRoutes = require('./routes/rooms');
const messagesRoutes = require('./routes/messages');
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/messages', messagesRoutes);

// Mongo
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('Mongo connected'))
  .catch(err => console.error(err));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000' }
});

// In-memory map to track online users { userId: socketId }
const onlineUsers = new Map();

// Helper: consistent private room name for 2 users
function getPrivateRoom(a, b) {
  return `private_${[a, b].sort().join('_')}`;
}

// Socket authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("Auth error"));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = payload; // { id, name, email }
    return next();
  } catch (err) {
    return next(new Error("Auth error"));
  }
});

io.on('connection', socket => {
  const userId = socket.user.id;
  onlineUsers.set(userId, socket.id);
  io.emit('onlineUsers', Array.from(onlineUsers.keys()));

  // --- Join/Leave rooms ---
  socket.on('joinRoom', (room) => {
    socket.join(room);
  });

  socket.on('leaveRoom', (room) => {
    socket.leave(room);
  });

  // Typing indicator
  socket.on('typing', ({ room, isTyping }) => {
    socket.to(room).emit('typing', { userId, isTyping });
  });

  // --- Unified sendMessage for both public & private ---
  socket.on('sendMessage', async ({ room, content, toUserId }) => {
    try {
      let message;

      if (toUserId) {
        // Private message
        const privateRoom = getPrivateRoom(userId, toUserId);

        message = await Message.create({
          room: privateRoom,
          content,
          sender: userId,
          receiver: toUserId,
          createdAt: new Date()
        });

        // Ensure both join the private room
        socket.join(privateRoom);
        if (onlineUsers.has(toUserId)) {
          io.sockets.sockets.get(onlineUsers.get(toUserId))?.join(privateRoom);
        }

        // Emit to private room
        io.to(privateRoom).emit('privateMessage', {
          _id: message._id,
          room: privateRoom,
          content: message.content,
          sender: message.sender,
          receiver: message.receiver,
          createdAt: message.createdAt
        });

      } else {
        // Public room
        message = await Message.create({
          room,
          content,
          sender: userId,
          receiver: null,
          createdAt: new Date()
        });

        io.to(room).emit('newMessage', {
          _id: message._id,
          room: message.room,
          content: message.content,
          sender: message.sender,
          createdAt: message.createdAt
        });
      }
    } catch (err) {
      console.error("Error in sendMessage:", err);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    onlineUsers.delete(userId);
    io.emit('onlineUsers', Array.from(onlineUsers.keys()));
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log('Server listening on', PORT));

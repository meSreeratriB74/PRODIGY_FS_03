import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { token, user } = useContext(AuthContext);
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({}); // {room: {userId: true}}
  const [privateMessages, setPrivateMessages] = useState({}); 
  // structure: { userId: [ {sender, content, createdAt} ] }

  useEffect(() => {
    if (token && !socketRef.current) {
      const s = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
        auth: { token }
      });
      socketRef.current = s;

      // Errors
      s.on('connect_error', (err) => console.error('Socket connect error', err.message));

      // Online users
      s.on('onlineUsers', (list) => setOnlineUsers(list));

      // Typing status
      s.on('typing', ({ userId, isTyping }) => {
        setTypingUsers(prev => ({ ...prev, [userId]: isTyping }));
      });

      // Private messages
      s.on('privateMessage', ({ sender, content, createdAt }) => {
        setPrivateMessages(prev => {
          const updated = { ...prev };
          if (!updated[sender]) updated[sender] = [];
          updated[sender].push({ sender, content, createdAt });
          return updated;
        });
      });

      // cleanup on unmount
      return () => {
        s.disconnect();
        socketRef.current = null;
      };
    }

    // if token removed, disconnect socket
    if (!token && socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  }, [token]);

  // ------------------- FUNCTIONS -------------------
  const joinRoom = (room) => { socketRef.current?.emit('joinRoom', room); };
  const leaveRoom = (room) => { socketRef.current?.emit('leaveRoom', room); };

  const sendMessage = (payload) => {
    // payload = { room, content, toUserId? }
    socketRef.current?.emit('sendMessage', payload);
  };

  const sendPrivateMessage = (toUserId, content) => {
    socketRef.current?.emit('sendMessage', {
      room: `private_${[user._id, toUserId].sort().join('_')}`, // consistent private room ID
      content,
      toUserId
    });

    // store locally for immediate UI feedback
    setPrivateMessages(prev => {
      const updated = { ...prev };
      if (!updated[toUserId]) updated[toUserId] = [];
      updated[toUserId].push({ sender: user._id, content, createdAt: new Date() });
      return updated;
    });
  };

  const emitTyping = (data) => { socketRef.current?.emit('typing', data); };

  return (
    <SocketContext.Provider value={{
      socket: socketRef.current,
      joinRoom,
      leaveRoom,
      sendMessage,
      sendPrivateMessage,
      onlineUsers,
      emitTyping,
      typingUsers,
      privateMessages
    }}>
      {children}
    </SocketContext.Provider>
  );
}

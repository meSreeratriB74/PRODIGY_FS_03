import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import { SocketContext } from '../contexts/SocketContext';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';
import RoomsList from '../components/RoomsList';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function Chat() {
  const { user, logout } = useContext(AuthContext);
  const { socket, joinRoom, sendMessage, onlineUsers, emitTyping } = useContext(SocketContext);

  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState('general'); 
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [activePrivateUser, setActivePrivateUser] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const r = await axios.get(`${API}/api/rooms`);
        setRooms(r.data);
        const u = await axios.get(`${API}/api/rooms/users`);
        setUsers(u.data.filter(x => x._id !== user.id));
      } catch (err) {
        console.error("Error fetching rooms/users:", err);
      }
    };
    fetchData();
  }, [user.id]);

  useEffect(() => {
    if (!currentRoom) return;
    const load = async () => {
      try {
        const res = await axios.get(`${API}/api/messages/${currentRoom}`);
        setMessages(res.data);
        joinRoom(currentRoom);
      } catch (err) {
        console.error("Error loading messages:", err);
      }
    };
    load();
    return () => {
      if (socket) socket.emit('leaveRoom', currentRoom);
    };
  }, [currentRoom, joinRoom, socket]);

  useEffect(() => {
    if (!socket) return;
    const handleNew = (msg) => {
      if (msg.room === currentRoom && msg.sender !== user.id) {
        setMessages(prev => [...prev, msg]);
      }
    };
    socket.on('newMessage', handleNew);
    socket.on('privateMessage', handleNew);
    return () => {
      socket.off('newMessage', handleNew);
      socket.off('privateMessage', handleNew);
    };
  }, [socket, currentRoom, user.id]);

  const handleSend = (text, toUserId = null) => {
    if (!text.trim()) return;
    if (!toUserId && currentRoom.startsWith('private_')) {
      const ids = currentRoom.replace('private_', '').split('_');
      toUserId = ids.find(id => id !== user.id);
    }
    const msg = {
      _id: Date.now(),
      room: currentRoom,
      content: text,
      sender: user.id,
      to: toUserId,
      createdAt: new Date()
    };
    setMessages(prev => [...prev, msg]);
    sendMessage({ room: currentRoom, content: text, toUserId });
  };

  let activeUserId = null;
  if (currentRoom.startsWith('private_')) {
    const ids = currentRoom.replace('private_', '').split('_');
    activeUserId = ids.find(id => id !== user.id);
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Segoe UI, sans-serif', background: '#e5ddd5' }}>
      
      {/* Sidebar */}
      <aside style={{
        width: 280,
        borderRight: '1px solid #ccc',
        background: '#8986e6ff',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 5px rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '20px', textAlign: 'center', borderBottom: '1px solid #eee' }}>
          <h3 style={{ margin: 0, color: '#333' }}>{user.name}</h3>
          <button onClick={logout} style={{
            marginTop: 10,
            padding: '8px 14px',
            border: 'none',
            borderRadius: 6,
            background: '#ff4d4f',
            color: '#fff',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'background 0.3s'
          }}
          onMouseOver={e => e.currentTarget.style.background = '#d9363e'}
          onMouseOut={e => e.currentTarget.style.background = '#ff4d4f'}
          >
            Logout
          </button>
        </div>

        <div style={{ padding: '10px', flex: 1, overflowY: 'auto' }}>
          <h4 style={{ margin: '10px 0', color: '#555' }}>Rooms</h4>
          <RoomsList
            rooms={rooms}
            current={currentRoom}
            onSelect={(room) => {
              setActivePrivateUser(null);
              setCurrentRoom(room);
            }}
          />

          <h4 style={{ margin: '20px 0 10px 0', color: '#555' }}>Users</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {users.map(u => (
              <li key={u._id} style={{ marginBottom: 8 }}>
                <button
                  onClick={() => {
                    const room = `private_${[user.id, u._id].sort().join('_')}`;
                    setActivePrivateUser(u);
                    setCurrentRoom(room);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 12px',
                    border: 'none',
                    borderRadius: 8,
                    background: activePrivateUser?._id === u._id ? '#4f46e5' : '#d7e5ffff',
                    color: activePrivateUser?._id === u._id ? '#ffffffff' : '#333',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'background 0.3s'
                  }}
                  onMouseOver={e => {
                    if (activePrivateUser?._id !== u._id) e.currentTarget.style.background = '#e2e8f0';
                  }}
                  onMouseOut={e => {
                    if (activePrivateUser?._id !== u._id) e.currentTarget.style.background = '#f0f0f0';
                  }}
                >
                  {u.name} <span style={{ fontSize: 12 }}>{onlineUsers.includes(u._id) ? '🟢' : '⚪'}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Main Chat */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{
          padding: '15px 20px',
          borderBottom: '1px solid  #6260fcff',
          background: '#e3f685ff',
          fontWeight: 600,
          fontSize: 16
        }}>
          {activePrivateUser
            ? `Private chat with ${activePrivateUser.name}`
            : `Room: ${currentRoom}`}
        </div>

        {/* Messages */}
        <div style={{
          flex: 1,
          padding: '15px 20px',
          overflowY: 'auto',
          background: '#ffffffff',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          <MessageList messages={messages} currentUserId={user.id} />
        </div>

        {/* Input */}
        <div style={{
          padding: 15,
          borderTop: '1px solid #6260fcff',
          background: '#afcbffff'
        }}>
          <MessageInput
            onSend={(text) => handleSend(text, activeUserId)}
            onTyping={(isTyping) => emitTyping({ room: currentRoom, isTyping })}
            toUserId={activeUserId}
          />
        </div>
      </main>
    </div>
  );
}

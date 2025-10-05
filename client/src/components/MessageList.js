import React, { useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export default function MessageList({ messages }) {
  const ref = useRef();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    // auto scroll to bottom whenever messages update
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '10px',
        gap: '8px',
      }}
    >
      {messages.map((m) => {
        const isOwn = m.sender === user.id || m.sender?._id === user.id;
        return (
          <div
            key={m._id || Math.random()}
            style={{
              display: 'flex',
              justifyContent: isOwn ? 'flex-end' : 'flex-start',
            }}
          >
            <div
              style={{
                backgroundColor: isOwn ? '#DCF8C6' : '#F0F0F0',
                color: '#000',
                padding: '10px 14px',
                borderRadius: '18px',
                maxWidth: '70%',
                wordWrap: 'break-word',
                boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
              }}
            >
              {/* Sender name (only show in public rooms or if not own message) */}
              {!isOwn && (
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 'bold',
                    color: '#555',
                    marginBottom: 4,
                  }}
                >
                  {m.sender?.name || 'User'}
                </div>
              )}

              {/* Message content */}
              <div>{m.content}</div>

              {/* Timestamp */}
              <div
                style={{
                  fontSize: 10,
                  color: '#777',
                  marginTop: 4,
                  textAlign: 'right',
                }}
              >
                {new Date(m.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={ref} />
    </div>
  );
}

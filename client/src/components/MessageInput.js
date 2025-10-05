import React, { useState, useRef } from 'react';

export default function MessageInput({ onSend, onTyping, toUserId = null }) {
  const [text, setText] = useState('');
  const typingTimeout = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    // send text + recipient (for private chat)
    onSend(trimmed, toUserId);
    setText('');
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setText(value);

    if (onTyping) {
      onTyping(true);

      // debounce turning off typing status
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => onTyping(false), 1000);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderTop: '1px solid #ccc',
        paddingTop: '8px',
      }}
    >
      <input
        value={text}
        onChange={handleChange}
        placeholder={
          toUserId ? 'Message privately...' : 'Type a message...'
        }
        style={{
          flex: 1,
          padding: '10px',
          borderRadius: '20px',
          border: '1px solid #ddd',
          outline: 'none',
          fontSize: '15px',
        }}
      />
      <button
        type="submit"
        style={{
          padding: '10px 16px',
          borderRadius: '20px',
          backgroundColor: '#25D366', // WhatsApp green
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        Send
      </button>
    </form>
  );
}

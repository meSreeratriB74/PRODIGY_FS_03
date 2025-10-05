import React from 'react';

export default function RoomsList({ rooms, current, onSelect, privateRooms = [] }) {
  return (
    <div>
      {/* Public Rooms */}
      <h4>Rooms</h4>
      <ul>
        {rooms.map(r => (
          <li key={r}>
            <button
              style={{ fontWeight: r === current ? 'bold' : 'normal' }}
              onClick={() => onSelect(r)}
            >
              {r}
            </button>
          </li>
        ))}
      </ul>

      {/* Private Rooms (optional) */}
      {privateRooms.length > 0 && (
        <>
          <h4>Private Chats</h4>
          <ul>
            {privateRooms.map(pr => (
              <li key={pr.id}>
                <button
                  style={{ fontWeight: pr.room === current ? 'bold' : 'normal' }}
                  onClick={() => onSelect(pr.room)}
                >
                  {pr.name} {pr.online ? '●' : '○'}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

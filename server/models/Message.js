const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  // For group messages
  room: { type: String, default: null }, // null if it's a private message

  // For private messages
  sender: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  receiver: {   // renamed from "to" for clarity
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    default: null // null if it's a group message
  },

  // Common fields
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', MessageSchema);

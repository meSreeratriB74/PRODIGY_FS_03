const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// static list of demo rooms
const rooms = ['general', 'random', 'tech'];

router.get('/', auth, (req,res) => {
  res.json(rooms);
});

router.get('/users', auth, async (req,res) => {
  const users = await User.find().select('name email').lean();
  res.json(users);
});

module.exports = router;

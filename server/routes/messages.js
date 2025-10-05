const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

// GET messages for a room (pagination)
router.get('/:room', auth, async (req,res) => {
  const room = req.params.room;
  const page = parseInt(req.query.page) || 1;
  const limit = 50;
  try {
    const msgs = await Message.find({ room })
      .sort({ createdAt: 1 })
      .skip((page-1)*limit)
      .limit(limit)
      .populate('sender', 'name email')
      .lean();
    res.json(msgs);
  } catch (err) { res.status(500).json({ msg:'err' }); }
});

module.exports = router;

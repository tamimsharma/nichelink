const express = require('express');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { requireAuth, requirePro } = require('../middleware/auth');

const router = express.Router();

// List my conversations
router.get('/conversations', requireAuth, requirePro, async (req, res) => {
  const conversations = await Conversation.find({ members: req.user.id })
    .sort({ lastMessageAt: -1, updatedAt: -1 })
    .lean();
  res.json(conversations);
});

// Create/get a 1-on-1 conversation
router.post('/conversations', requireAuth, requirePro, async (req, res) => {
  const { otherUserId } = req.body;
  if (!otherUserId) return res.status(400).json({ message: 'otherUserId is required' });
  if (otherUserId === req.user.id) return res.status(400).json({ message: 'Invalid otherUserId' });

  const membersSorted = [req.user.id, otherUserId].sort();
  let conversation = await Conversation.findOne({ members: membersSorted });
  if (!conversation) {
    conversation = await Conversation.create({ members: membersSorted });
  }
  res.status(201).json(conversation);
});

router.get('/conversations/:conversationId/messages', requireAuth, requirePro, async (req, res) => {
  const conversation = await Conversation.findById(req.params.conversationId).lean();
  if (!conversation) return res.status(404).json({ message: 'Not found' });
  if (!conversation.members.map(String).includes(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const messages = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .lean();
  res.json(messages);
});

module.exports = router;


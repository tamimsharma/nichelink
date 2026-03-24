const express = require('express');
const { optionalAuth } = require('../middleware/auth');
const { User } = require('../models/User');

const router = express.Router();

// Basic user search (for starting DMs)
router.get('/search', optionalAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json([]);

  const users = await User.find({
    $or: [
      { username: { $regex: q, $options: 'i' } },
      { displayName: { $regex: q, $options: 'i' } },
    ],
  })
    .select('username displayName avatarUrl role subscriptionTier')
    .limit(10)
    .lean();

  res.json(users);
});

// Public profile (safe fields)
router.get('/:id', optionalAuth, async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('username displayName avatarUrl bio role subscriptionTier createdAt')
    .lean();
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json(user);
});

module.exports = router;


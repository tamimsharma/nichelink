const express = require('express');
const ProjectMatch = require('../models/ProjectMatch');
const Community = require('../models/Community');
const { requireAuth, requirePro } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, requirePro, async (req, res) => {
  const matches = await ProjectMatch.find({ isOpen: true }).sort({ createdAt: -1 }).lean();
  res.json(matches);
});

router.post('/', requireAuth, requirePro, async (req, res) => {
  const { title, description, tags, communitySlug } = req.body;
  if (!title || !description) return res.status(400).json({ message: 'Missing title/description' });
  let communityId = undefined;
  if (communitySlug) {
    const community = await Community.findOne({ slug: communitySlug }).lean();
    if (!community) return res.status(404).json({ message: 'Community not found' });
    communityId = community._id;
  }
  const match = await ProjectMatch.create({
    community: communityId,
    createdBy: req.user.id,
    title,
    description,
    tags: Array.isArray(tags) ? tags : [],
  });
  res.status(201).json(match);
});

router.patch('/:id/close', requireAuth, requirePro, async (req, res) => {
  const match = await ProjectMatch.findById(req.params.id);
  if (!match) return res.status(404).json({ message: 'Not found' });
  if (String(match.createdBy) !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
  match.isOpen = false;
  await match.save();
  res.json(match);
});

module.exports = router;


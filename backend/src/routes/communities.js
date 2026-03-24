const express = require('express');
const Community = require('../models/Community');
const { User, Roles } = require('../models/User');
const slugify = require('../utils/slugify');
const { optionalAuth, requireAuth, requireRole, requirePro } = require('../middleware/auth');

const router = express.Router();

// List communities (Free users can see public; Pro/Admin can see all)
router.get('/', optionalAuth, async (req, res) => {
  const isPro = req.user?.subscriptionTier === 'pro' || req.user?.role === Roles.Admin;
  const filter = isPro ? {} : { isProOnly: false };
  const communities = await Community.find(filter).sort({ createdAt: -1 }).lean();
  res.json(communities);
});

// Create community (Admin only). Optionally mark pro-only.
router.post('/', requireAuth, requireRole(Roles.Admin), async (req, res) => {
  const { name, description, isProOnly } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });
  const slug = slugify(name);
  const exists = await Community.findOne({ slug });
  if (exists) return res.status(409).json({ message: 'Community already exists' });

  const community = await Community.create({
    name,
    slug,
    description,
    isProOnly: !!isProOnly,
    createdBy: req.user.id,
    members: [req.user.id],
  });
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { joinedCommunities: community._id } });
  res.status(201).json(community);
});

router.get('/:slug', optionalAuth, async (req, res) => {
  const community = await Community.findOne({ slug: req.params.slug }).lean();
  if (!community) return res.status(404).json({ message: 'Not found' });

  if (community.isProOnly) {
    const isPro = req.user?.subscriptionTier === 'pro' || req.user?.role === Roles.Admin;
    if (!isPro) return res.status(402).json({ message: 'Pro subscription required' });
  }
  res.json(community);
});

// Join community (pro-only communities require Pro)
router.post('/:slug/join', requireAuth, async (req, res) => {
  const community = await Community.findOne({ slug: req.params.slug });
  if (!community) return res.status(404).json({ message: 'Not found' });
  if (community.isProOnly) {
    // requirePro uses token's tier; keep it consistent
    return requirePro(req, res, async () => {
      community.members.addToSet(req.user.id);
      await community.save();
      await User.findByIdAndUpdate(req.user.id, { $addToSet: { joinedCommunities: community._id } });
      res.json({ ok: true });
    });
  }
  community.members.addToSet(req.user.id);
  await community.save();
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { joinedCommunities: community._id } });
  res.json({ ok: true });
});

router.post('/:slug/leave', requireAuth, async (req, res) => {
  const community = await Community.findOne({ slug: req.params.slug });
  if (!community) return res.status(404).json({ message: 'Not found' });
  community.members.pull(req.user.id);
  await community.save();
  await User.findByIdAndUpdate(req.user.id, { $pull: { joinedCommunities: community._id } });
  res.json({ ok: true });
});

module.exports = router;


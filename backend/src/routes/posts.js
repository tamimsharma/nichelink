const express = require('express');
const Community = require('../models/Community');
const Post = require('../models/Post');
const { Roles } = require('../models/User');
const { optionalAuth, requireAuth, requirePro } = require('../middleware/auth');

const router = express.Router();

// Read feed for a community.
// Free tier: can read only public community posts.
router.get('/community/:slug', optionalAuth, async (req, res) => {
  const community = await Community.findOne({ slug: req.params.slug }).lean();
  if (!community) return res.status(404).json({ message: 'Community not found' });

  if (community.isProOnly) {
    const isPro = req.user?.subscriptionTier === 'pro' || req.user?.role === Roles.Admin;
    if (!isPro) return res.status(402).json({ message: 'Pro subscription required' });
  }

  const posts = await Post.find({ community: community._id })
    .sort({ createdAt: -1 })
    .populate('author', 'username displayName avatarUrl')
    .lean();
  res.json(posts);
});

router.get('/:postId', optionalAuth, async (req, res) => {
  const post = await Post.findById(req.params.postId)
    .populate('author', 'username displayName avatarUrl')
    .populate('community', 'name slug isProOnly')
    .lean();
  if (!post) return res.status(404).json({ message: 'Not found' });
  if (post.community?.isProOnly) {
    const isPro = req.user?.subscriptionTier === 'pro' || req.user?.role === Roles.Admin;
    if (!isPro) return res.status(402).json({ message: 'Pro subscription required' });
  }
  res.json(post);
});

// Create post: Pro for posting. (Spec: free tier read-only)
router.post('/community/:slug', requireAuth, requirePro, async (req, res) => {
  const { title, contentHtml, images } = req.body;
  const community = await Community.findOne({ slug: req.params.slug });
  if (!community) return res.status(404).json({ message: 'Community not found' });
  if (!title || !contentHtml) return res.status(400).json({ message: 'Missing title/content' });

  if (community.isProOnly) {
    // already requirePro, ok
  }

  const post = await Post.create({
    community: community._id,
    author: req.user.id,
    title,
    contentHtml,
    images: Array.isArray(images) ? images : [],
  });
  res.status(201).json(post);
});

router.put('/:postId', requireAuth, async (req, res) => {
  const { title, contentHtml, images } = req.body;
  const post = await Post.findById(req.params.postId).populate('community', 'isProOnly');
  if (!post) return res.status(404).json({ message: 'Not found' });

  // author or admin
  if (String(post.author) !== req.user.id && req.user.role !== Roles.Admin) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  // editing still requires Pro unless admin
  if (req.user.role !== Roles.Admin) {
    return requirePro(req, res, async () => {
      if (title !== undefined) post.title = title;
      if (contentHtml !== undefined) post.contentHtml = contentHtml;
      if (images !== undefined) post.images = images;
      await post.save();
      res.json(post);
    });
  }

  if (title !== undefined) post.title = title;
  if (contentHtml !== undefined) post.contentHtml = contentHtml;
  if (images !== undefined) post.images = images;
  await post.save();
  res.json(post);
});

router.delete('/:postId', requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) return res.status(404).json({ message: 'Not found' });
  if (String(post.author) !== req.user.id && req.user.role !== Roles.Admin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  await post.deleteOne();
  res.json({ ok: true });
});

module.exports = router;


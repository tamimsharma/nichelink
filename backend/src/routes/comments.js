const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { Roles } = require('../models/User');
const { optionalAuth, requireAuth, requirePro } = require('../middleware/auth');

const router = express.Router();

router.get('/post/:postId', optionalAuth, async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .sort({ createdAt: 1 })
    .populate('author', 'username displayName avatarUrl')
    .lean();
  res.json(comments);
});

// Free tier is read-only, so commenting requires Pro.
router.post('/post/:postId', requireAuth, requirePro, async (req, res) => {
  const { content, parentComment } = req.body;
  if (!content) return res.status(400).json({ message: 'Content is required' });
  const post = await Post.findById(req.params.postId).lean();
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const comment = await Comment.create({
    post: req.params.postId,
    author: req.user.id,
    parentComment: parentComment || null,
    content,
  });
  res.status(201).json(comment);
});

router.delete('/:commentId', requireAuth, async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) return res.status(404).json({ message: 'Not found' });
  if (String(comment.author) !== req.user.id && req.user.role !== Roles.Admin) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  await comment.deleteOne();
  res.json({ ok: true });
});

module.exports = router;


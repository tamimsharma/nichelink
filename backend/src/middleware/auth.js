const jwt = require('jsonwebtoken');
const { User, Roles } = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

function getTokenFromReq(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.split(' ')[1];
}

function optionalAuth(req, _res, next) {
  const token = getTokenFromReq(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
  } catch (_err) {
    // ignore
  }
  next();
}

function requireAuth(req, res, next) {
  const token = getTokenFromReq(req);
  if (!token) return res.status(401).json({ message: 'Missing authorization header' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    const dbUser = await User.findById(req.user.id).select('role subscriptionTier').lean();
    if (!dbUser) return res.status(401).json({ message: 'Not authenticated' });
    const role = dbUser.role || Roles.FreeMember;
    req.user.role = role;
    req.user.subscriptionTier = dbUser.subscriptionTier;
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    return next();
  };
}

async function requirePro(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  const dbUser = await User.findById(req.user.id).select('role subscriptionTier').lean();
  if (!dbUser) return res.status(401).json({ message: 'Not authenticated' });
  const role = dbUser.role || Roles.FreeMember;
  const tier = dbUser.subscriptionTier || 'free';
  req.user.role = role;
  req.user.subscriptionTier = tier;
  if (role === Roles.Admin) return next();
  if (tier !== 'pro') return res.status(402).json({ message: 'Pro subscription required' });
  return next();
}

module.exports = {
  optionalAuth,
  requireAuth,
  requireRole,
  requirePro,
};


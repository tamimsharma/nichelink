const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { User, SubscriptionTiers } = require('../models/User');

const router = express.Router();

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  // lazy import so backend can run without stripe configured
  // eslint-disable-next-line global-require
  return require('stripe')(process.env.STRIPE_SECRET_KEY);
}

// Create Stripe Checkout Session for upgrading to Pro (test mode)
router.post('/create-checkout-session', requireAuth, async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.status(501).json({ message: 'Stripe not configured' });

  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const successUrl = process.env.STRIPE_SUCCESS_URL || 'http://localhost:5173/billing/success';
  const cancelUrl = process.env.STRIPE_CANCEL_URL || 'http://localhost:5173/billing/cancel';

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [
      {
        price: process.env.STRIPE_PRO_PRICE_ID,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: String(user._id),
    customer_email: user.email,
    metadata: {
      userId: String(user._id),
    },
  });

  res.json({ url: session.url });
});

// Stripe webhook (minimal): update user subscriptionTier when checkout completes.
// NOTE: In production you must verify signatures with STRIPE_WEBHOOK_SECRET.
router.post('/webhook', async (req, res) => {
    const stripe = getStripe();
    if (!stripe) return res.status(501).send('Stripe not configured');

    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event = null;
    try {
      if (webhookSecret) {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
      } else {
        // Dev fallback (NOT secure): accept raw event
        event = JSON.parse(req.body.toString('utf8'));
      }
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session?.metadata?.userId || session?.client_reference_id;
      if (userId) {
        await User.findByIdAndUpdate(userId, { subscriptionTier: SubscriptionTiers.Pro });
      }
    }

    res.json({ received: true });
});

// Dev-only helper: upgrade without Stripe
router.post('/dev/upgrade', requireAuth, async (req, res) => {
  if (process.env.NODE_ENV === 'production') return res.status(404).json({ message: 'Not found' });
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { subscriptionTier: SubscriptionTiers.Pro },
    { new: true }
  ).select('-passwordHash');
  res.json(user);
});

module.exports = router;


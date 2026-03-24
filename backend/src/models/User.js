const mongoose = require('mongoose');

const Roles = Object.freeze({
  Guest: 'Guest',
  FreeMember: 'FreeMember',
  ProMember: 'ProMember',
  Admin: 'Admin',
});

const SubscriptionTiers = Object.freeze({
  Free: 'free',
  Pro: 'pro',
});

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },

    displayName: { type: String, required: true, trim: true },
    avatarUrl: { type: String },
    bio: { type: String },

    role: { type: String, enum: Object.values(Roles), default: Roles.FreeMember, index: true },
    subscriptionTier: {
      type: String,
      enum: Object.values(SubscriptionTiers),
      default: SubscriptionTiers.Free,
      index: true,
    },

    joinedCommunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],

    stripeCustomerId: { type: String },
    stripeSubscriptionId: { type: String },
  },
  { timestamps: true }
);

UserSchema.virtual('isPro').get(function isPro() {
  return this.subscriptionTier === SubscriptionTiers.Pro || this.role === Roles.Admin;
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Roles,
  SubscriptionTiers,
};


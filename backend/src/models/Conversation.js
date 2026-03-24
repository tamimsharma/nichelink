const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema(
  {
    members: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      validate: [(v) => Array.isArray(v) && v.length === 2, 'Conversation must have 2 members'],
    },
    lastMessageAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

ConversationSchema.index({ members: 1 }, { unique: true });

module.exports = mongoose.model('Conversation', ConversationSchema);


const mongoose = require('mongoose');

const ProjectMatchSchema = new mongoose.Schema(
  {
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    tags: [{ type: String, trim: true, lowercase: true }],
    isOpen: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ProjectMatchSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('ProjectMatch', ProjectMatchSchema);


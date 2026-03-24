const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema(
  {
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    title: { type: String, required: true, trim: true, maxlength: 140 },
    contentHtml: { type: String, required: true }, // from Quill/Draft.js; sanitize on client + server validation
    images: [{ url: String, publicId: String }],
  },
  { timestamps: true }
);

PostSchema.index({ title: 'text', contentHtml: 'text' });

module.exports = mongoose.model('Post', PostSchema);


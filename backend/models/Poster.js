const mongoose = require('mongoose');

const posterSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 300
  },
  image: {
    type: String,
    required: true // URL to image
  },
  redirectUrl: {
    type: String, // Where to go when clicked
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 0 // Higher number = higher priority
  },
  startDate: {
    type: Date // Optional scheduling
  },
  endDate: {
    type: Date // Optional scheduling
  },
  clicks: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  targetedInterests: [{
    type: String // Optional categorization for personalization
  }]
}, {
  timestamps: true
});

// Indexes for performance
posterSchema.index({ isActive: 1, priority: -1 });
posterSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model('Poster', posterSchema);

const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  message: {
    type: String,
    required: true,
    maxlength: 5000
  },
  type: {
    type: String,
    enum: ['user', 'ai', 'system'],
    default: 'user'
  },
  channel: {
    type: String,
    enum: ['direct', 'course', 'ai_chat'],
    default: 'direct'
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  metadata: {
    aiModel: String,
    context: String,
    tokensUsed: Number
  }
}, {
  timestamps: true
});

chatMessageSchema.index({ sender: 1, receiver: 1 });
chatMessageSchema.index({ channel: 1, courseId: 1 });
chatMessageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);

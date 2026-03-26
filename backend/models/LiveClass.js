const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Class title is required'],
    trim: true
  },
  description: String,
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roomId: {
    type: String,
    required: true,
    unique: true
  },
  jitsiDomain: {
    type: String,
    default: 'meet.jit.si'
  },
  scheduledAt: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    default: 60
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  attendees: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: Date,
    leftAt: Date
  }],
  maxParticipants: {
    type: Number,
    default: 100
  },
  recordingUrl: String
}, {
  timestamps: true
});

liveClassSchema.index({ course: 1, scheduledAt: 1 });
liveClassSchema.index({ teacher: 1 });
liveClassSchema.index({ status: 1 });

module.exports = mongoose.model('LiveClass', liveClassSchema);

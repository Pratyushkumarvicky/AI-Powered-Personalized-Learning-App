const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recommendedCourse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  recommendedLesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  reason: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['next_lesson', 'difficulty_adjustment', 'weak_topic', 'new_course', 'review'],
    required: true
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5
  },
  factors: {
    quizScore: Number,
    timeTaken: Number,
    attempts: Number,
    engagementTime: Number,
    weakTopics: [String]
  },
  isActedUpon: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

recommendationSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);

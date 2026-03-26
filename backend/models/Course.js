const mongoose = require('mongoose');

const courseVideoSchema = new mongoose.Schema({
  order: { type: Number, required: true, min: 1 },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  youtubeUrl: { type: String, default: '', trim: true },
  localUrl: { type: String, default: '', trim: true }
}, { _id: false });

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: 2000
  },
  courseCode: {
    type: String,
    unique: true,
    required: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  thumbnail: {
    type: String,
    default: ''
  },
  youtubeVideos: {
    type: [courseVideoSchema],
    default: [],
    validate: [
      {
        validator: function(videos) {
          if (!Array.isArray(videos)) return false;
          for (const v of videos) {
            const hasYoutube = typeof v.youtubeUrl === 'string' && v.youtubeUrl.trim().length > 0;
            const hasLocal = typeof v.localUrl === 'string' && v.localUrl.trim().length > 0;
            if (!hasYoutube && !hasLocal) return false;
          }
          return true;
        },
        message: 'Each video must have at least one link (YouTube or Local).'
      },
      {
        validator: function(videos) {
          if (!Array.isArray(videos) || videos.length === 0) return true;
          const orders = videos.map(v => v.order).filter(n => typeof n === 'number' && Number.isFinite(n));
          if (orders.length !== videos.length) return false;
          const unique = new Set(orders);
          if (unique.size !== orders.length) return false;
          const sorted = [...orders].sort((a, b) => a - b);
          for (let i = 0; i < sorted.length; i++) {
            if (sorted[i] !== i + 1) return false;
          }
          return true;
        },
        message: 'Video order must be unique and sequential starting from 1 (no duplicates).'
      }
    ]
  },
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  isFree: {
    type: Boolean,
    default: false
  },
  teachers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  lessons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  quizzes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  }],
  enrolledStudents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  language: {
    type: String,
    default: 'en'
  },
  tags: [String],
  rating: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  totalDuration: {
    type: Number,
    default: 0
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

courseSchema.index({ title: 'text', description: 'text', category: 'text' });
courseSchema.index({ courseCode: 1 });
courseSchema.index({ isFree: 1, isPublished: 1 });

module.exports = mongoose.model('Course', courseSchema);

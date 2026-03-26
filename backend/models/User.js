const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
    select: false
  },
  uniqueUserID: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student'
  },
  profileImage: {
    type: String,
    default: ''
  },
  preferredLanguage: {
    type: String,
    enum: ['en', 'hi', 'te', 'ta', 'bn'],
    default: 'en'
  },
  enrolledCourses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  assignedCourses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  learningPreferences: {
    preferredDifficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    dailyGoalMinutes: { type: Number, default: 30 },
    preferredContentType: { type: String, enum: ['text', 'video', 'mixed'], default: 'mixed' }
  },
  quizHistory: [{
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
    score: Number,
    completedAt: Date
  }],
  progressData: {
    totalXP: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: Date.now },
    totalTimeSpent: { type: Number, default: 0 },
    lessonsCompleted: { type: Number, default: 0 },
    quizzesCompleted: { type: Number, default: 0 }
  },
  performanceMetrics: {
    weakAreas: [String],
    strongAreas: [String],
    averageScore: { type: Number, default: 0 }
  },
  aiSuggestionsHistory: [{
    nextTopics: [String],
    weakAreas: [String],
    difficultyLevel: String,
    studyPlan: String,
    aiMessage: String,
    createdAt: { type: Date, default: Date.now }
  }],
  badges: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Badge'
  }],
  notifications: [{
    message: String,
    type: { type: String, enum: ['info', 'success', 'warning', 'achievement'] },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  activityLog: [{
    action: String,
    details: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

/* Pre-save: hash password */
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/* Compare password method */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/* Strip sensitive data */
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.__v;
  return user;
};

/* Indexes for performance */
userSchema.index({ email: 1, uniqueUserID: 1 });
userSchema.index({ role: 1 });
userSchema.index({ name: 'text' });

module.exports = mongoose.model('User', userSchema);

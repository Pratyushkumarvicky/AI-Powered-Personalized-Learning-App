const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Lesson = require('../models/Lesson');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const LiveClass = require('../models/LiveClass');
const Recommendation = require('../models/Recommendation');
const Badge = require('../models/Badge');
const AdaptiveLearning = require('../services/adaptiveLearning');
const NotificationService = require('../services/notificationService');
const AIService = require('../services/aiService');

/**
 * Student Controller - Learning, progress, and gamification
 */

/* GET /api/student/profile */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
      .populate('enrolledCourses', 'title courseCode thumbnail price isFree')
      .populate('badges');

    res.json({ success: true, data: user });
  } catch (error) { next(error); }
};

/* GET /api/student/courses */
exports.browseCourses = async (req, res, next) => {
  try {
    const { category, difficulty, search, page = 1, limit = 20 } = req.query;
    const filter = { isPublished: true };

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(filter)
      .populate('teachers', 'name')
      .select('-enrolledStudents')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Course.countDocuments(filter);

    res.json({
      success: true,
      data: { courses, total, page: parseInt(page), totalPages: Math.ceil(total / limit) }
    });
  } catch (error) { next(error); }
};

/* POST /api/student/enroll/:courseId */
exports.enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const existing = await Enrollment.findOne({ student: req.userId, course: course._id });
    if (existing) return res.status(400).json({ success: false, message: 'Already enrolled.' });

    /* Check free course limit */
    if (course.isFree) {
      const freeEnrollments = await Enrollment.countDocuments({
        student: req.userId,
        paymentStatus: 'free'
      });
      if (freeEnrollments >= 5) {
        return res.status(400).json({ success: false, message: 'Free course limit reached (5). Purchase to continue.' });
      }
    }

    /* For paid courses, payment must be processed first */
    if (!course.isFree && course.price > 0) {
      return res.status(402).json({
        success: false,
        message: 'Payment required',
        data: { courseId: course._id, price: course.price, courseCode: course.courseCode }
      });
    }

    const enrollment = await Enrollment.create({
      student: req.userId,
      course: course._id,
      paymentStatus: 'free'
    });

    /* Update user enrolled courses */
    await User.findByIdAndUpdate(req.userId, { $addToSet: { enrolledCourses: course._id } });
    await Course.findByIdAndUpdate(course._id, { $addToSet: { enrolledStudents: req.userId } });

    /* Create progress tracker */
    await Progress.create({ student: req.userId, course: course._id });

    /* Add XP */
    const user = await User.findById(req.userId);
    user.progressData.totalXP += 25;
    await user.save();

    await NotificationService.addNotification(user, `Enrolled in "${course.title}". +25 XP!`, 'success');

    res.status(201).json({ success: true, message: 'Enrolled successfully', data: enrollment });
  } catch (error) { next(error); }
};

/* GET /api/student/course/:courseId/lessons */
exports.getCourseLessons = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({ student: req.userId, course: req.params.courseId });
    if (!enrollment) return res.status(403).json({ success: false, message: 'Not enrolled in this course.' });

    const lessons = await Lesson.find({ course: req.params.courseId }).sort({ order: 1 });
    const quizzes = await Quiz.find({ course: req.params.courseId, isPublished: true });

    const courseData = await Course.findById(req.params.courseId)
      .select('title thumbnail youtubeVideos')
      .populate('teachers', 'name email');

    res.json({
      success: true,
      data: {
        course: courseData,
        lessons,
        quizzes,
        completedLessons: enrollment.completedLessons,
        completedQuizzes: enrollment.completedQuizzes || []
      }
    });
  } catch (error) { next(error); }
};

/* POST /api/student/lesson/:lessonId/complete */
exports.completeLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found.' });

    const { timeSpent } = req.body;

    const progress = await Progress.findOne({ student: req.userId, course: lesson.course });
    if (!progress) return res.status(403).json({ success: false, message: 'Not enrolled.' });

    /* Check if already completed */
    const alreadyCompleted = progress.lessonsCompleted.find(
      l => l.lesson.toString() === lesson._id.toString()
    );
    if (alreadyCompleted) {
      return res.json({ success: true, message: 'Already completed', data: progress });
    }

    progress.lessonsCompleted.push({ lesson: lesson._id, timeSpent: timeSpent || 0 });

    /* Calculate overall progress */
    const totalLessons = await Lesson.countDocuments({ course: lesson.course });
    progress.overallProgress = Math.round((progress.lessonsCompleted.length / totalLessons) * 100);

    /* Add daily activity */
    progress.dailyActivity.push({
      date: new Date(),
      minutesSpent: Math.round((timeSpent || 0) / 60),
      lessonsViewed: 1,
      quizzesAttempted: 0
    });

    await progress.save();

    /* Update enrollment */
    await Enrollment.findOneAndUpdate(
      { student: req.userId, course: lesson.course },
      {
        $addToSet: { completedLessons: lesson._id },
        progress: progress.overallProgress,
        lastAccessedAt: new Date()
      }
    );

    /* XP rewards */
    const user = await User.findById(req.userId);
    user.progressData.totalXP += 15;
    user.progressData.lessonsCompleted += 1;
    user.progressData.totalTimeSpent += (timeSpent || 0);
    await user.save();

    /* Check for badges */
    await checkAndAwardBadges(user);

    res.json({ success: true, message: 'Lesson completed. +15 XP!', data: progress });
  } catch (error) { next(error); }
};

/* POST /api/student/quiz/:quizId/submit */
exports.submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found.' });

    const { answers, timeTaken } = req.body;

    /* Check attempts */
    const previousAttempts = await QuizResult.countDocuments({ student: req.userId, quiz: quiz._id });
    if (previousAttempts >= quiz.maxAttempts) {
      return res.status(400).json({ success: false, message: 'Maximum attempts reached.' });
    }

    /* Grade quiz */
    let score = 0;
    const gradedAnswers = [];
    const fraudFlags = [];

    for (const answer of answers) {
      const question = quiz.questions.id(answer.questionId);
      if (!question) continue;

      let isCorrect = false;

      if (question.type === 'mcq' || question.type === 'fill_blank') {
        isCorrect = String(answer.answer).toLowerCase().trim() === String(question.correctAnswer).toLowerCase().trim();
      } else if (question.type === 'drag_drop') {
        isCorrect = JSON.stringify(answer.answer) === JSON.stringify(question.dragDropItems.correctOrder);
      }

      if (isCorrect) score += question.points;

      gradedAnswers.push({
        questionId: question._id,
        answer: answer.answer,
        isCorrect,
        timeTaken: answer.timeTaken || 0
      });

      /* Fraud detection: extremely fast correct answers */
      if (isCorrect && answer.timeTaken < 2) {
        fraudFlags.push({
          type: 'suspicious_speed',
          description: `Answered correctly in ${answer.timeTaken}s`,
          timestamp: new Date()
        });
      }
    }

    const percentage = quiz.totalPoints > 0 ? Math.round((score / quiz.totalPoints) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    /* XP calculation */
    const xpEarned = passed ? Math.round(percentage * 0.5) + 20 : Math.round(percentage * 0.2);

    const result = await QuizResult.create({
      student: req.userId,
      quiz: quiz._id,
      course: quiz.course,
      answers: gradedAnswers,
      score,
      totalPoints: quiz.totalPoints,
      percentage,
      passed,
      timeTaken: timeTaken || 0,
      attemptNumber: previousAttempts + 1,
      xpEarned,
      fraudFlags
    });

    /* Update user stats */
    const user = await User.findById(req.userId);
    user.progressData.totalXP += xpEarned;
    user.progressData.quizzesCompleted += 1;
    user.quizHistory.push({ quiz: quiz._id, score: percentage, completedAt: new Date() });
    await user.save();

    /* Update progress and enrollment */
    await Progress.findOneAndUpdate(
      { student: req.userId, course: quiz.course },
      { $push: { quizScores: { quiz: quiz._id, score, percentage, completedAt: new Date() } } }
    );

    await Enrollment.findOneAndUpdate(
      { student: req.userId, course: quiz.course },
      { $addToSet: { completedQuizzes: quiz._id }, lastAccessedAt: new Date() }
    );

    /* Run adaptive learning */
    const recommendations = await AdaptiveLearning.analyzeAndRecommend(req.userId, quiz.course);

    /* Check for badges */
    await checkAndAwardBadges(user);

    res.json({
      success: true,
      message: passed ? `Quiz passed! +${xpEarned} XP!` : `Keep trying! +${xpEarned} XP`,
      data: {
        result,
        recommendations: recommendations.map(r => ({ type: r.type, reason: r.reason }))
      }
    });
  } catch (error) { next(error); }
};

/* GET /api/student/progress/:courseId */
exports.getCourseProgress = async (req, res, next) => {
  try {
    const progress = await Progress.findOne({ student: req.userId, course: req.params.courseId });
    if (!progress) return res.status(404).json({ success: false, message: 'No progress data found.' });

    res.json({ success: true, data: progress });
  } catch (error) { next(error); }
};

/* GET /api/student/progress */
exports.getOverallProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate('badges');
    const enrollments = await Enrollment.find({ student: req.userId }).populate('course', 'title thumbnail');
    const progresses = await Progress.find({ student: req.userId });

    res.json({
      success: true,
      data: {
        overview: user.progressData,
        badges: user.badges,
        enrollments,
        courseProgress: progresses,
        quizHistory: user.quizHistory,
        performanceMetrics: user.performanceMetrics,
        aiSuggestionsHistory: user.aiSuggestionsHistory
      }
    });
  } catch (error) { next(error); }
};

/* GET /api/student/recommendations */
exports.getRecommendations = async (req, res, next) => {
  try {
    const recommendations = await Recommendation.find({ student: req.userId, isActedUpon: false })
      .populate('recommendedCourse', 'title')
      .populate('recommendedLesson', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ success: true, data: recommendations });
  } catch (error) { next(error); }
};

/* GET /api/student/leaderboard */
exports.getLeaderboard = async (req, res, next) => {
  try {
    const leaders = await User.find({ role: 'student', isActive: true })
      .select('name profileImage progressData.totalXP progressData.level progressData.streak')
      .sort({ 'progressData.totalXP': -1 })
      .limit(50);

    /* Add rank */
    const leaderboard = leaders.map((user, index) => ({
      rank: index + 1,
      name: user.name,
      profileImage: user.profileImage,
      xp: user.progressData.totalXP,
      level: user.progressData.level,
      streak: user.progressData.streak
    }));

    res.json({ success: true, data: leaderboard });
  } catch (error) { next(error); }
};

/* GET /api/student/notifications */
exports.getNotifications = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('notifications');
    const notifications = user.notifications.sort((a, b) => b.createdAt - a.createdAt).slice(0, 30);

    res.json({ success: true, data: notifications });
  } catch (error) { next(error); }
};

/* PUT /api/student/notifications/read */
exports.markNotificationsRead = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.userId, {
      $set: { 'notifications.$[].read': true }
    });
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) { next(error); }
};

/* POST /api/student/ai-suggestions */
exports.generateAISuggestions = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).populate('quizHistory.quiz');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Gather Stats
    let totalScore = 0;
    const completedQuizzes = user.quizHistory.length;
    
    user.quizHistory.forEach(q => { totalScore += q.score; });
    const averageScore = completedQuizzes > 0 ? Math.round(totalScore / completedQuizzes) : 0;
    
    // 1. Rule-Based Logic
    let ruleDifficulty = 'beginner';
    let ruleAction = '';
    
    if (averageScore < 40) {
      ruleDifficulty = 'beginner';
      ruleAction = 'Suggest easy content, show hints, recommend revision.';
    } else if (averageScore >= 40 && averageScore <= 70) {
      ruleDifficulty = 'intermediate';
      ruleAction = 'Suggest moderate content, give practice quizzes.';
    } else {
      ruleDifficulty = 'advanced';
      ruleAction = 'Suggest advanced problems, recommend next topic.';
    }

    const studentStats = {
      averageScore,
      totalXP: user.progressData.totalXP,
      quizzesCompleted: user.progressData.quizzesCompleted,
      lessonsCompleted: user.progressData.lessonsCompleted
    };

    // 2. Gemini AI
    const aiData = await AIService.getPersonalizedSuggestion(studentStats) || {
      nextTopics: ['Review basics'],
      weakAreas: ['Needs assessment'],
      studyPlan: ruleAction,
      aiMessage: 'Keep practicing to unlock AI suggestions!'
    };

    const finalSuggestion = {
      nextTopics: aiData.nextTopics || [],
      weakAreas: aiData.weakAreas || [],
      difficultyLevel: ruleDifficulty,
      studyPlan: aiData.studyPlan || ruleAction,
      aiMessage: aiData.aiMessage || 'Keep up the good work!'
    };

    // Save history & update metrics
    user.aiSuggestionsHistory.push(finalSuggestion);
    user.performanceMetrics = {
      weakAreas: finalSuggestion.weakAreas,
      strongAreas: [], // Could be expanded later
      averageScore
    };
    await user.save();

    res.json({ success: true, data: finalSuggestion });
  } catch (error) { next(error); }
};

/* GET /api/student/live-classes */
exports.getUpcomingClasses = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.userId }).select('course');
    const courseIds = enrollments.map(e => e.course);

    const classes = await LiveClass.find({
      course: { $in: courseIds },
      status: { $in: ['scheduled', 'live'] },
      scheduledAt: { $gte: new Date() }
    })
      .populate('course', 'title')
      .populate('teacher', 'name')
      .sort({ scheduledAt: 1 });

    res.json({ success: true, data: classes });
  } catch (error) { next(error); }
};

/* Internal: Badge checking */
async function checkAndAwardBadges(user) {
  try {
    const badges = await Badge.find();
    for (const badge of badges) {
      if (user.badges.includes(badge._id)) continue;

      let earned = false;
      const criteria = badge.criteria;

      if (criteria && criteria.type === 'lessons_completed' && user.progressData.lessonsCompleted >= criteria.threshold) {
        earned = true;
      } else if (criteria && criteria.type === 'quizzes_completed' && user.progressData.quizzesCompleted >= criteria.threshold) {
        earned = true;
      } else if (criteria && criteria.type === 'xp_total' && user.progressData.totalXP >= criteria.threshold) {
        earned = true;
      } else if (criteria && criteria.type === 'streak' && user.progressData.streak >= criteria.threshold) {
        earned = true;
      }

      if (earned) {
        user.badges.push(badge._id);
        user.progressData.totalXP += badge.xpReward;
        await NotificationService.addNotification(
          user,
          `🏆 Badge earned: ${badge.name}! +${badge.xpReward} XP`,
          'achievement'
        );
      }
    }
    await user.save();
  } catch (error) {
    console.error('Badge check error:', error.message);
  }
}

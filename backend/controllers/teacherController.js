const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const User = require('../models/User');
const LiveClass = require('../models/LiveClass');
const { v4: uuidv4 } = require('uuid');

/**
 * Teacher Controller - Course, lesson, quiz, and live class management
 */

/* GET /api/teacher/courses */
exports.getMyCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ teachers: req.userId })
      .populate('enrolledStudents', 'name email uniqueUserID')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: courses });
  } catch (error) { next(error); }
};

/* PUT /api/teacher/course/:id/videos */
exports.updateCourseVideos = async (req, res, next) => {
  try {
    const { youtubeVideos } = req.body;
    
    if (!Array.isArray(youtubeVideos)) {
      return res.status(400).json({ success: false, message: 'youtubeVideos must be an array' });
    }

    const normalizedVideos = youtubeVideos.map(v => ({
      order: v.order,
      title: v.title,
      description: v.description,
      youtubeUrl: (v.youtubeUrl ?? v.url ?? ''),
      localUrl: (v.localUrl ?? '')
    })).sort((a, b) => (a.order || 0) - (b.order || 0));

    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, teachers: req.userId },
      { youtubeVideos: normalizedVideos },
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(403).json({ success: false, message: 'Not authorized or course not found.' });
    }

    res.json({ success: true, message: 'Course videos updated successfully!', data: course });
  } catch (error) { next(error); }
};

/* POST /api/teacher/lesson */
exports.createLesson = async (req, res, next) => {
  try {
    const { title, content, type, videoUrl, courseId, duration, difficulty, translations, resources } = req.body;

    const course = await Course.findOne({ _id: courseId, teachers: req.userId });
    if (!course) return res.status(403).json({ success: false, message: 'Not authorized for this course.' });

    const lessonCount = await Lesson.countDocuments({ course: courseId });

    const lesson = await Lesson.create({
      title, content, type: type || 'text',
      videoUrl, course: courseId,
      order: lessonCount + 1,
      duration: duration || 0,
      difficulty: difficulty || 'beginner',
      translations: translations || {},
      resources: resources || [],
      createdBy: req.userId
    });

    course.lessons.push(lesson._id);
    await course.save();

    res.status(201).json({ success: true, message: 'Lesson created', data: lesson });
  } catch (error) { next(error); }
};

/* PUT /api/teacher/lesson/:id */
exports.updateLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findOne({ _id: req.params.id, createdBy: req.userId });
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found.' });

    Object.assign(lesson, req.body);
    await lesson.save();

    res.json({ success: true, data: lesson });
  } catch (error) { next(error); }
};

/* DELETE /api/teacher/lesson/:id */
exports.deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findOneAndDelete({ _id: req.params.id, createdBy: req.userId });
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found.' });

    await Course.findByIdAndUpdate(lesson.course, { $pull: { lessons: lesson._id } });

    res.json({ success: true, message: 'Lesson deleted' });
  } catch (error) { next(error); }
};

/* POST /api/teacher/quiz */
exports.createQuiz = async (req, res, next) => {
  try {
    const { title, description, courseId, lessonId, questions, timeLimit, maxAttempts, passingScore } = req.body;

    const course = await Course.findOne({ _id: courseId, teachers: req.userId });
    if (!course) return res.status(403).json({ success: false, message: 'Not authorized for this course.' });

    const quiz = await Quiz.create({
      title, description,
      course: courseId,
      lesson: lessonId || null,
      questions: questions || [],
      timeLimit: timeLimit || 0,
      maxAttempts: maxAttempts || 3,
      passingScore: passingScore || 60,
      isPublished: true,
      createdBy: req.userId
    });

    course.quizzes.push(quiz._id);
    await course.save();

    res.status(201).json({ success: true, message: 'Quiz created', data: quiz });
  } catch (error) { next(error); }
};

/* PUT /api/teacher/quiz/:id */
exports.updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, createdBy: req.userId });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found.' });

    Object.assign(quiz, req.body);
    await quiz.save();

    res.json({ success: true, data: quiz });
  } catch (error) { next(error); }
};

/* GET /api/teacher/student-analytics/:courseId */
exports.getStudentAnalytics = async (req, res, next) => {
  try {
    const course = await Course.findOne({ _id: req.params.courseId, teachers: req.userId });
    if (!course) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email uniqueUserID progressData');

    const quizResults = await QuizResult.find({ course: req.params.courseId })
      .populate('student', 'name')
      .populate('quiz', 'title')
      .sort({ createdAt: -1 });

    const progressData = await Progress.find({ course: req.params.courseId })
      .populate('student', 'name email');

    /* Calculate class averages */
    const avgScore = quizResults.length > 0
      ? quizResults.reduce((sum, r) => sum + r.percentage, 0) / quizResults.length
      : 0;

    res.json({
      success: true,
      data: {
        totalStudents: enrollments.length,
        averageQuizScore: avgScore.toFixed(1),
        enrollments,
        recentQuizResults: quizResults.slice(0, 20),
        progressData
      }
    });
  } catch (error) { next(error); }
};

/* POST /api/teacher/live-class */
exports.createLiveClass = async (req, res, next) => {
  try {
    const { title, description, courseId, scheduledAt, duration } = req.body;

    const course = await Course.findOne({ _id: courseId, teachers: req.userId });
    if (!course) return res.status(403).json({ success: false, message: 'Not authorized.' });

    const roomId = `smarttutor-${uuidv4().split('-')[0]}`;

    const liveClass = await LiveClass.create({
      title, description,
      course: courseId,
      teacher: req.userId,
      roomId,
      jitsiDomain: process.env.JITSI_DOMAIN || 'meet.jit.si',
      scheduledAt: new Date(scheduledAt),
      duration: duration || 60
    });

    res.status(201).json({ success: true, message: 'Live class scheduled', data: liveClass });
  } catch (error) { next(error); }
};

/* PUT /api/teacher/live-class/:id/start */
exports.startLiveClass = async (req, res, next) => {
  try {
    const liveClass = await LiveClass.findOne({ _id: req.params.id, teacher: req.userId });
    if (!liveClass) return res.status(404).json({ success: false, message: 'Class not found.' });

    liveClass.status = 'live';
    await liveClass.save();

    res.json({
      success: true,
      message: 'Class started',
      data: {
        roomId: liveClass.roomId,
        domain: liveClass.jitsiDomain,
        joinUrl: `https://${liveClass.jitsiDomain}/${liveClass.roomId}`
      }
    });
  } catch (error) { next(error); }
};

/* PUT /api/teacher/live-class/:id/end */
exports.endLiveClass = async (req, res, next) => {
  try {
    const liveClass = await LiveClass.findOne({ _id: req.params.id, teacher: req.userId });
    if (!liveClass) return res.status(404).json({ success: false, message: 'Class not found.' });

    liveClass.status = 'completed';
    await liveClass.save();

    res.json({ success: true, message: 'Class ended' });
  } catch (error) { next(error); }
};

/* GET /api/teacher/live-classes */
exports.getMyLiveClasses = async (req, res, next) => {
  try {
    const classes = await LiveClass.find({ teacher: req.userId })
      .populate('course', 'title')
      .sort({ scheduledAt: -1 });

    res.json({ success: true, data: classes });
  } catch (error) { next(error); }
};

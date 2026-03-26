const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Transaction = require('../models/Transaction');
const QuizResult = require('../models/QuizResult');
const Badge = require('../models/Badge');
const { generateUserId } = require('../utils/generateId');
const { generateCourseCode } = require('../utils/courseCode');

/**
 * Admin Controller - Full system management
 */

/* POST /api/admin/add-student */
exports.addStudent = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already exists.' });

    const user = await User.create({
      name, email, password,
      role: 'student',
      uniqueUserID: generateUserId('student')
    });

    res.status(201).json({ success: true, message: 'Student created', data: user });
  } catch (error) { next(error); }
};

/* POST /api/admin/add-teacher */
exports.addTeacher = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already exists.' });

    const user = await User.create({
      name, email, password,
      role: 'teacher',
      uniqueUserID: generateUserId('teacher')
    });

    res.status(201).json({ success: true, message: 'Teacher created', data: user });
  } catch (error) { next(error); }
};

/* DELETE /api/admin/remove-user/:id */
exports.removeUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot remove admin.' });

    await User.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: `User ${user.name} permanently deleted.` });
  } catch (error) { next(error); }
};

/* POST /api/admin/add-course */
exports.addCourse = async (req, res, next) => {
  try {
    const { title, description, category, price, isFree, difficulty, language, tags, thumbnail, youtubeVideos } = req.body;
    
    let imageUrl = thumbnail;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const fallbackImages = [
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80',
      'https://images.unsplash.com/photo-1515378960530-7c0da622a4fa?w=800&q=80'
    ];

    let parsedVideos = [];
    if (youtubeVideos) {
      try {
        parsedVideos = typeof youtubeVideos === 'string' ? JSON.parse(youtubeVideos) : youtubeVideos;
      } catch (e) {
        parsedVideos = [];
      }
    }
    const normalizedVideos = Array.isArray(parsedVideos)
      ? parsedVideos.map(v => ({
          order: v.order,
          title: v.title,
          description: v.description,
          youtubeUrl: (v.youtubeUrl ?? v.url ?? ''),
          localUrl: (v.localUrl ?? '')
        })).sort((a, b) => (a.order || 0) - (b.order || 0))
      : [];

    const course = await Course.create({
      title, description, category,
      price: isFree === 'true' || isFree === true ? 0 : (price || 0),
      isFree: isFree === 'true' || isFree === true,
      difficulty: difficulty || 'beginner',
      language: language || 'en',
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',')) : [],
      thumbnail: imageUrl || fallbackImages[Math.floor(Math.random() * fallbackImages.length)],
      courseCode: generateCourseCode(),
      createdBy: req.userId,
      isPublished: true,
      youtubeVideos: normalizedVideos
    });

    res.status(201).json({ success: true, message: 'Course created', data: course });
  } catch (error) { next(error); }
};

/* DELETE /api/admin/remove-course/:id */
exports.removeCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    res.json({ success: true, message: `Course "${course.title}" permanently deleted.` });
  } catch (error) { next(error); }
};

/* PUT /api/admin/assign-teacher */
exports.assignTeacher = async (req, res, next) => {
  try {
    const { teacherId, courseId } = req.body;

    const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found.' });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    if (!course.teachers.includes(teacherId)) {
      course.teachers.push(teacherId);
      await course.save();
    }

    if (!teacher.assignedCourses.includes(courseId)) {
      teacher.assignedCourses.push(courseId);
      await teacher.save();
    }

    res.json({ success: true, message: `Teacher ${teacher.name} assigned to ${course.title}` });
  } catch (error) { next(error); }
};

/* GET /api/admin/users */
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { uniqueUserID: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-activityLog -notifications')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: { users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) }
    });
  } catch (error) { next(error); }
};

/* GET /api/admin/student/:id */
exports.getStudentDetails = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id)
      .populate('enrolledCourses')
      .populate('badges')
      .populate('quizHistory.quiz');

    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

    const enrollments = await Enrollment.find({ student: student._id }).populate('course');
    const quizResults = await QuizResult.find({ student: student._id }).populate('quiz', 'title');

    res.json({
      success: true,
      data: { student, enrollments, quizResults }
    });
  } catch (error) { next(error); }
};

/* GET /api/admin/analytics */
exports.getAnalytics = async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    const totalTeachers = await User.countDocuments({ role: 'teacher', isActive: true });
    const totalCourses = await Course.countDocuments({ isPublished: true });
    const totalEnrollments = await Enrollment.countDocuments({ status: 'active' });
    const totalRevenue = await Transaction.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const recentEnrollments = await Enrollment.find()
      .populate('student', 'name email')
      .populate('course', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    const courseStats = await Course.aggregate([
      { $match: { isPublished: true } },
      { $project: { title: 1, enrolledCount: { $size: '$enrolledStudents' }, rating: '$rating.average' } },
      { $sort: { enrolledCount: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalStudents,
          totalTeachers,
          totalCourses,
          totalEnrollments,
          totalRevenue: totalRevenue[0]?.total || 0
        },
        recentEnrollments,
        topCourses: courseStats
      }
    });
  } catch (error) { next(error); }
};

/* POST /api/admin/badge */
exports.createBadge = async (req, res, next) => {
  try {
    const badge = await Badge.create(req.body);
    res.status(201).json({ success: true, data: badge });
  } catch (error) { next(error); }
};

/* GET /api/admin/courses */
exports.getAllCourses = async (req, res, next) => {
  try {
    const courses = await Course.find()
      .populate('teachers', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: courses });
  } catch (error) { next(error); }
};

/* PUT /api/admin/course/:id */
exports.updateCourse = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    
    if (req.file) {
      updateData.thumbnail = `/uploads/${req.file.filename}`;
    }
    if (updateData.isFree !== undefined) {
      updateData.isFree = updateData.isFree === 'true' || updateData.isFree === true;
      if (updateData.isFree) updateData.price = 0;
    }
    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',');
    }
    if (updateData.youtubeVideos) {
      if (typeof updateData.youtubeVideos === 'string') {
        try { updateData.youtubeVideos = JSON.parse(updateData.youtubeVideos); } catch (e) {}
      }
      if (Array.isArray(updateData.youtubeVideos)) {
        updateData.youtubeVideos = updateData.youtubeVideos.map(v => ({
          order: v.order,
          title: v.title,
          description: v.description,
          youtubeUrl: (v.youtubeUrl ?? v.url ?? ''),
          localUrl: (v.localUrl ?? '')
        })).sort((a, b) => (a.order || 0) - (b.order || 0));
      }
    }

    const course = await Course.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    res.json({ success: true, data: course });
  } catch (error) { next(error); }
};

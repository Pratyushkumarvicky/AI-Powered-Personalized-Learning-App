const Course = require('../models/Course');
const Lesson = require('../models/Lesson');

/**
 * Course Controller - Public course operations
 */

/* GET /api/courses */
exports.getAllCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ isPublished: true })
      .populate('teachers', 'name profileImage')
      .select('-enrolledStudents')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: courses });
  } catch (error) { next(error); }
};

/* GET /api/courses/:id */
exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teachers', 'name profileImage')
      .populate('lessons', 'title type duration order difficulty');

    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    res.json({ success: true, data: course });
  } catch (error) { next(error); }
};

/* GET /api/courses/code/:code */
exports.getCourseByCode = async (req, res, next) => {
  try {
    const course = await Course.findOne({ courseCode: req.params.code, isPublished: true })
      .populate('teachers', 'name')
      .populate('lessons', 'title type duration');

    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    res.json({ success: true, data: course });
  } catch (error) { next(error); }
};

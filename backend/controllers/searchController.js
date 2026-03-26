const User = require('../models/User');
const Course = require('../models/Course');

exports.search = async (req, res, next) => {
  try {
    const { q, type } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Search query required.' });

    const results = {};

    if (!type || type === 'students') {
      results.students = await User.find({
        role: 'student', isActive: true,
        $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }, { uniqueUserID: { $regex: q, $options: 'i' } }]
      }).select('name email uniqueUserID profileImage').limit(10);
    }
    if (!type || type === 'teachers') {
      results.teachers = await User.find({
        role: 'teacher', isActive: true,
        $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }]
      }).select('name email uniqueUserID').limit(10);
    }
    if (!type || type === 'courses') {
      results.courses = await Course.find({
        isPublished: true,
        $or: [{ title: { $regex: q, $options: 'i' } }, { courseCode: { $regex: q, $options: 'i' } }, { category: { $regex: q, $options: 'i' } }]
      }).select('title courseCode category price isFree').limit(10);
    }

    res.json({ success: true, data: results });
  } catch (error) { next(error); }
};

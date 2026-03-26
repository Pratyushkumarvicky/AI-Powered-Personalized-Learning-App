const LiveClass = require('../models/LiveClass');

/**
 * Live Class Controller
 */

/* GET /api/live-classes/course/:courseId */
exports.getLiveClassesByCourse = async (req, res, next) => {
  try {
    const classes = await LiveClass.find({
      course: req.params.courseId,
      status: { $in: ['scheduled', 'live'] }
    })
      .populate('teacher', 'name profileImage')
      .sort({ scheduledAt: 1 });

    res.json({ success: true, data: classes });
  } catch (error) { next(error); }
};

/* GET /api/live-classes/:id */
exports.getLiveClassById = async (req, res, next) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id)
      .populate('teacher', 'name profileImage')
      .populate('course', 'title');

    if (!liveClass) return res.status(404).json({ success: false, message: 'Class not found.' });

    res.json({
      success: true,
      data: {
        ...liveClass.toJSON(),
        joinUrl: `https://${liveClass.jitsiDomain}/${liveClass.roomId}`
      }
    });
  } catch (error) { next(error); }
};

/* POST /api/live-classes/:id/join */
exports.joinLiveClass = async (req, res, next) => {
  try {
    const liveClass = await LiveClass.findById(req.params.id);
    if (!liveClass) return res.status(404).json({ success: false, message: 'Class not found.' });

    if (liveClass.status === 'completed') {
      return res.status(400).json({ success: false, message: 'This class has ended.' });
    }

    /* Record attendance */
    const existing = liveClass.attendees.find(a => a.user.toString() === req.userId.toString());
    if (!existing) {
      liveClass.attendees.push({ user: req.userId, joinedAt: new Date() });
      await liveClass.save();
    }

    res.json({
      success: true,
      data: {
        roomId: liveClass.roomId,
        domain: liveClass.jitsiDomain,
        joinUrl: `https://${liveClass.jitsiDomain}/${liveClass.roomId}`
      }
    });
  } catch (error) { next(error); }
};

const Progress = require('../models/Progress');
const QuizResult = require('../models/QuizResult');
const Enrollment = require('../models/Enrollment');

exports.getDashboard = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.userId }).populate('course', 'title thumbnail');
    const progresses = await Progress.find({ student: req.userId });
    const recentQuiz = await QuizResult.find({ student: req.userId }).populate('quiz', 'title').sort({ createdAt: -1 }).limit(10);

    const totalCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.status === 'completed').length;
    const avgProgress = progresses.length > 0 ? Math.round(progresses.reduce((s, p) => s + p.overallProgress, 0) / progresses.length) : 0;

    const weeklyActivity = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      let mins = 0;
      for (const p of progresses) {
        const d = p.dailyActivity.find(a => new Date(a.date).toDateString() === date.toDateString());
        if (d) mins += d.minutesSpent;
      }
      weeklyActivity.push({ day: date.toLocaleDateString('en', { weekday: 'short' }), minutes: mins });
    }

    res.json({ success: true, data: { summary: { totalCourses, completedCourses, avgProgress }, courseProgress: progresses, recentQuiz, weeklyActivity } });
  } catch (error) { next(error); }
};

const User = require('../models/User');
const Badge = require('../models/Badge');

exports.getLeaderboard = async (req, res, next) => {
  try {
    const leaders = await User.find({ role: 'student', isActive: true })
      .select('name profileImage progressData.totalXP progressData.level progressData.streak')
      .sort({ 'progressData.totalXP': -1 }).limit(50);
    const lb = leaders.map((u, i) => ({
      rank: i + 1, name: u.name, profileImage: u.profileImage,
      xp: u.progressData.totalXP, level: u.progressData.level, streak: u.progressData.streak
    }));
    res.json({ success: true, data: lb });
  } catch (error) { next(error); }
};

exports.getDailyChallenges = async (req, res, next) => {
  try {
    const challenges = [
      { id: 1, title: 'Complete 2 Lessons', xp: 30, type: 'lessons', target: 2 },
      { id: 2, title: 'Score 80%+ on a Quiz', xp: 40, type: 'quiz_score', target: 80 },
      { id: 3, title: 'Study for 30 Minutes', xp: 25, type: 'time', target: 30 },
      { id: 4, title: 'Attempt 3 Quizzes', xp: 35, type: 'quizzes', target: 3 }
    ];
    res.json({ success: true, data: challenges });
  } catch (error) { next(error); }
};

exports.getBadges = async (req, res, next) => {
  try {
    const allBadges = await Badge.find();
    const user = await User.findById(req.userId).select('badges');
    const badgesData = allBadges.map(b => ({
      ...b.toJSON(), earned: user.badges.includes(b._id)
    }));
    res.json({ success: true, data: badgesData });
  } catch (error) { next(error); }
};

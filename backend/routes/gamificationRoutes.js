const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/gamificationController');

router.get('/leaderboard', auth, ctrl.getLeaderboard);
router.get('/challenges', auth, ctrl.getDailyChallenges);
router.get('/badges', auth, ctrl.getBadges);

module.exports = router;

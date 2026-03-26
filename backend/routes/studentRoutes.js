const router = require('express').Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const ctrl = require('../controllers/studentController');

router.use(auth, rbac('student'));

router.get('/profile', ctrl.getProfile);
router.get('/courses', ctrl.browseCourses);
router.post('/enroll/:courseId', ctrl.enrollCourse);
router.get('/course/:courseId/lessons', ctrl.getCourseLessons);
router.post('/lesson/:lessonId/complete', ctrl.completeLesson);
router.post('/quiz/:quizId/submit', ctrl.submitQuiz);
router.get('/progress/:courseId', ctrl.getCourseProgress);
router.get('/progress', ctrl.getOverallProgress);
router.post('/ai-suggestions', ctrl.generateAISuggestions);
router.get('/recommendations', ctrl.getRecommendations);
router.get('/leaderboard', ctrl.getLeaderboard);
router.get('/notifications', ctrl.getNotifications);
router.put('/notifications/read', ctrl.markNotificationsRead);
router.get('/live-classes', ctrl.getUpcomingClasses);

module.exports = router;

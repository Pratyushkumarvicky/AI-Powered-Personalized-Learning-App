const router = require('express').Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const ctrl = require('../controllers/teacherController');

router.use(auth, rbac('teacher', 'admin'));

router.get('/courses', ctrl.getMyCourses);
router.put('/course/:id/videos', ctrl.updateCourseVideos);
router.post('/lesson', ctrl.createLesson);
router.put('/lesson/:id', ctrl.updateLesson);
router.delete('/lesson/:id', ctrl.deleteLesson);
router.post('/quiz', ctrl.createQuiz);
router.put('/quiz/:id', ctrl.updateQuiz);
router.get('/student-analytics/:courseId', ctrl.getStudentAnalytics);
router.post('/live-class', ctrl.createLiveClass);
router.put('/live-class/:id/start', ctrl.startLiveClass);
router.put('/live-class/:id/end', ctrl.endLiveClass);
router.get('/live-classes', ctrl.getMyLiveClasses);

module.exports = router;

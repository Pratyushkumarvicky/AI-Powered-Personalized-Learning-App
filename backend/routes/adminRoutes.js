const router = require('express').Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const ctrl = require('../controllers/adminController');
const upload = require('../middleware/upload');

router.use(auth, rbac('admin'));

router.post('/add-student', ctrl.addStudent);
router.post('/add-teacher', ctrl.addTeacher);
router.delete('/remove-user/:id', ctrl.removeUser);
router.post('/add-course', upload.single('thumbnail'), ctrl.addCourse);
router.delete('/remove-course/:id', ctrl.removeCourse);
router.put('/assign-teacher', ctrl.assignTeacher);
router.get('/users', ctrl.getAllUsers);
router.get('/student/:id', ctrl.getStudentDetails);
router.get('/analytics', ctrl.getAnalytics);
router.post('/badge', ctrl.createBadge);
router.get('/courses', ctrl.getAllCourses);
router.put('/course/:id', upload.single('thumbnail'), ctrl.updateCourse);

module.exports = router;

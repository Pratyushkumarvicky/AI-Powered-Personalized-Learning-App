const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/lessonController');

router.get('/:id', auth, ctrl.getLessonById);
router.get('/course/:courseId', auth, ctrl.getLessonsByCourse);

module.exports = router;

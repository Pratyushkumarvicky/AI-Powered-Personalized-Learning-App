const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/quizController');

router.get('/course/:courseId', auth, ctrl.getQuizzesByCourse);
router.get('/:id', auth, ctrl.getQuizById);
router.get('/:id/results', auth, ctrl.getQuizResults);

module.exports = router;

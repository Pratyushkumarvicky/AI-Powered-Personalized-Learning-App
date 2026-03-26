const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/liveClassController');

router.get('/course/:courseId', auth, ctrl.getLiveClassesByCourse);
router.get('/:id', auth, ctrl.getLiveClassById);
router.post('/:id/join', auth, ctrl.joinLiveClass);

module.exports = router;

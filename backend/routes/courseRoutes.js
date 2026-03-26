const router = require('express').Router();
const ctrl = require('../controllers/courseController');

router.get('/', ctrl.getAllCourses);
router.get('/:id', ctrl.getCourseById);
router.get('/code/:code', ctrl.getCourseByCode);

module.exports = router;

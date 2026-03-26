const router = require('express').Router();
const { auth } = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const ctrl = require('../controllers/posterController');
const upload = require('../middleware/upload');

// Public/Student routes
router.get('/active', auth, ctrl.getActivePosters);
router.post('/:id/click', auth, ctrl.trackClick);

// Admin-only routes
router.use(auth, rbac('admin'));

router.route('/')
  .get(ctrl.getAllPosters)
  .post(upload.single('thumbnail'), ctrl.createPoster); // Using 'thumbnail' key for multer

router.route('/:id')
  .put(upload.single('thumbnail'), ctrl.updatePoster)
  .delete(ctrl.deletePoster);

module.exports = router;

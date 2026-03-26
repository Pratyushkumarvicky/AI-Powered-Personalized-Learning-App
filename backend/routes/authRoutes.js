const router = require('express').Router();
const { register, login, getMe, updateProfile, uploadAvatar } = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', auth, getMe);
router.put('/profile', auth, updateProfile);
router.post('/upload-avatar', auth, upload.single('avatar'), uploadAvatar);

module.exports = router;

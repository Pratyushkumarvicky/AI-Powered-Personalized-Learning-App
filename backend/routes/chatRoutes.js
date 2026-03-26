const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const ctrl = require('../controllers/chatController');

router.post('/ai', auth, aiLimiter, ctrl.aiChat);
router.get('/history', auth, ctrl.getChatHistory);
router.post('/send', auth, ctrl.sendMessage);
router.get('/conversations', auth, ctrl.getConversations);

module.exports = router;

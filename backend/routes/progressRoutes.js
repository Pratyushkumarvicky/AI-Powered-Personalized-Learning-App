const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/progressController');

router.get('/dashboard', auth, ctrl.getDashboard);

module.exports = router;

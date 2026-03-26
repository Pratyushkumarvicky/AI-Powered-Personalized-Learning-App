const router = require('express').Router();
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/paymentController');

router.post('/create-order', auth, ctrl.createOrder);
router.post('/verify', auth, ctrl.verifyPayment);
router.get('/transactions', auth, ctrl.getTransactionHistory);

module.exports = router;

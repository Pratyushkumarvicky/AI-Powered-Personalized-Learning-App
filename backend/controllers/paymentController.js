const Razorpay = require('razorpay');
const crypto = require('crypto');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');

let razorpay = null;
try {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  }
} catch (e) { console.warn('⚠️  Razorpay not configured'); }

exports.createOrder = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    if (course.isFree) return res.status(400).json({ success: false, message: 'This is a free course.' });

    if (!razorpay) return res.status(503).json({ success: false, message: 'Payment service not configured.' });

    const receiptId = `rcpt_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const options = { amount: course.price * 100, currency: 'INR', receipt: receiptId, notes: { courseId: course._id.toString(), studentId: req.userId.toString() } };

    const order = await razorpay.orders.create(options);

    await Transaction.create({
      student: req.userId, course: course._id, amount: course.price, paymentMethod: 'card',
      razorpayOrderId: order.id, status: 'pending', receiptId
    });

    res.json({ success: true, data: { orderId: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID } });
  } catch (error) { next(error); }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentMethod } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

    if (expectedSig !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed.' });
    }

    const txn = await Transaction.findOne({ razorpayOrderId: razorpay_order_id });
    if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found.' });

    txn.razorpayPaymentId = razorpay_payment_id;
    txn.razorpaySignature = razorpay_signature;
    txn.status = 'completed';
    txn.paymentMethod = paymentMethod || 'card';
    await txn.save();

    const enrollment = await Enrollment.create({
      student: txn.student, course: txn.course, paymentStatus: 'paid', transactionId: txn._id
    });

    await User.findByIdAndUpdate(txn.student, { $addToSet: { enrolledCourses: txn.course } });
    await Course.findByIdAndUpdate(txn.course, { $addToSet: { enrolledStudents: txn.student } });
    await Progress.create({ student: txn.student, course: txn.course });

    res.json({ success: true, message: 'Payment verified. Enrolled!', data: enrollment });
  } catch (error) { next(error); }
};

exports.getTransactionHistory = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { student: req.userId };
    const txns = await Transaction.find(filter).populate('course', 'title courseCode').populate('student', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, data: txns });
  } catch (error) { next(error); }
};

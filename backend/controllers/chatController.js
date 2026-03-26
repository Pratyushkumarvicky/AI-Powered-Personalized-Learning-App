const AIService = require('../services/aiService');
const ChatMessage = require('../models/ChatMessage');

const User = require('../models/User');

/**
 * Chat Controller - Real-time messaging + AI chatbot
 */

/* POST /api/chat/ai */
exports.aiChat = async (req, res, next) => {
  try {
    const { message, context } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    // Log the incoming request for debugging
    console.log(`💬 AI Chat request from ${req.user.name} (${req.user.role}): "${message.substring(0, 50)}..."`);

    let response;
    if (req.user.role === 'teacher') {
      response = await AIService.getTeacherResponse(req.userId, message.trim(), context || {});
    } else {
      const user = await User.findById(req.userId).populate('quizHistory.quiz');
      let enhancedContext = { ...(context || {}) };
      if (user) {
        enhancedContext.totalXP = user.progressData.totalXP;
        enhancedContext.level = user.progressData.level;
        let avgScore = 0;
        if(user.quizHistory && user.quizHistory.length > 0){
            user.quizHistory.forEach(q => avgScore += q.score);
            avgScore = Math.round(avgScore / user.quizHistory.length);
        }
        enhancedContext.averageQuizScore = avgScore;
        enhancedContext.weakAreas = user.performanceMetrics?.weakAreas?.join(', ') || 'None identified yet';
      }
      response = await AIService.getStudentResponse(req.userId, message.trim(), enhancedContext);
    }

    console.log(`✅ AI Response generated (${response.tokensUsed} chars)`);
    res.json({ success: true, data: response });
  } catch (error) {
    console.error('❌ Chat controller error:', error.message);
    res.status(500).json({
      success: false,
      message: 'AI service error: ' + (error.message || 'Unknown error'),
      data: { reply: '❌ Server error. Please try again.', tokensUsed: 0 }
    });
  }
};

/* GET /api/chat/history */
exports.getChatHistory = async (req, res, next) => {
  try {
    const { channel = 'ai_chat', courseId, page = 1, limit = 50 } = req.query;
    const filter = { sender: req.userId, channel };
    if (courseId) filter.courseId = courseId;

    const messages = await ChatMessage.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: messages.reverse() });
  } catch (error) { next(error); }
};

/* POST /api/chat/send */
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, message, courseId } = req.body;

    const chatMessage = await ChatMessage.create({
      sender: req.userId,
      receiver: receiverId,
      message,
      channel: courseId ? 'course' : 'direct',
      courseId
    });

    /* Emit via socket if available */
    const io = req.app.get('io');
    if (io) {
      io.to(receiverId).emit('newMessage', chatMessage);
    }

    res.status(201).json({ success: true, data: chatMessage });
  } catch (error) { next(error); }
};

/* GET /api/chat/conversations */
exports.getConversations = async (req, res, next) => {
  try {
    const messages = await ChatMessage.aggregate([
      {
        $match: {
          $or: [{ sender: req.user._id }, { receiver: req.user._id }],
          channel: { $ne: 'ai_chat' }
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ['$sender', req.user._id] }, '$receiver', '$sender']
          },
          lastMessage: { $first: '$message' },
          lastTime: { $first: '$createdAt' },
          unread: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$receiver', req.user._id] }, { $eq: ['$isRead', false] }] }, 1, 0]
            }
          }
        }
      }
    ]);

    res.json({ success: true, data: messages });
  } catch (error) { next(error); }
};

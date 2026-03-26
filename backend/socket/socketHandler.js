const ChatMessage = require('../models/ChatMessage');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = (io) => {
  /* Auth middleware for socket connections */
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name role');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      socket.userId = user._id.toString();
      next();
    } catch (err) { next(new Error('Invalid token')); }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 ${socket.user.name} connected`);
    socket.join(socket.userId);

    socket.on('sendMessage', async (data) => {
      try {
        const msg = await ChatMessage.create({
          sender: socket.userId, receiver: data.receiverId,
          message: data.message, channel: data.courseId ? 'course' : 'direct',
          courseId: data.courseId
        });
        io.to(data.receiverId).emit('newMessage', msg);
        socket.emit('messageSent', msg);
      } catch (err) { socket.emit('error', { message: 'Failed to send message' }); }
    });

    socket.on('joinCourse', (courseId) => { socket.join(`course_${courseId}`); });

    socket.on('courseMessage', async (data) => {
      try {
        const msg = await ChatMessage.create({
          sender: socket.userId, message: data.message,
          channel: 'course', courseId: data.courseId
        });
        io.to(`course_${data.courseId}`).emit('courseMessage', {
          ...msg.toJSON(), senderName: socket.user.name
        });
      } catch (err) { socket.emit('error', { message: 'Failed to send' }); }
    });

    socket.on('typing', (data) => {
      socket.to(data.receiverId || `course_${data.courseId}`).emit('userTyping', {
        userId: socket.userId, name: socket.user.name
      });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 ${socket.user.name} disconnected`);
    });
  });
};

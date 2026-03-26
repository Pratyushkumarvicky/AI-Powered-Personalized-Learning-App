require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');

const connectDB = require('./config/db');
const { initGemini } = require('./config/gemini');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const socketHandler = require('./socket/socketHandler');
const NotificationService = require('./services/notificationService');

const app = express();
const server = http.createServer(app);

/* Socket.io setup */
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] }
});
app.set('io', io);
socketHandler(io);

/* Security & Performance */
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

/* Static files */
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* API Routes */
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/teacher', require('./routes/teacherRoutes'));
app.use('/api/student', require('./routes/studentRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/lessons', require('./routes/lessonRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/live-classes', require('./routes/liveClassRoutes'));
app.use('/api/progress', require('./routes/progressRoutes'));
app.use('/api/gamification', require('./routes/gamificationRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/posters', require('./routes/posterRoutes'));

/* Health check */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

/* Error handler */
app.use(errorHandler);

/* Seed admin account */
const seedAdmin = async () => {
  const User = require('./models/User');
  const { generateUserId } = require('./utils/generateId');

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'System Administrator';

  if (!adminEmail || !adminPassword) return;

  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      uniqueUserID: generateUserId('admin'),
      isActive: true
    });
    console.log(`✅ Admin seeded: ${adminEmail}`);
  }
};

/* Seed default badges */
const seedBadges = async () => {
  const Badge = require('./models/Badge');
  const count = await Badge.countDocuments();
  if (count > 0) return;

  const defaults = [
    { name: 'First Steps', description: 'Complete your first lesson', icon: '👣', type: 'completion', criteria: { type: 'lessons_completed', threshold: 1 }, xpReward: 25, rarity: 'common' },
    { name: 'Knowledge Seeker', description: 'Complete 10 lessons', icon: '📚', type: 'completion', criteria: { type: 'lessons_completed', threshold: 10 }, xpReward: 100, rarity: 'rare' },
    { name: 'Quiz Master', description: 'Complete 5 quizzes', icon: '🧠', type: 'achievement', criteria: { type: 'quizzes_completed', threshold: 5 }, xpReward: 75, rarity: 'rare' },
    { name: 'Scholar', description: 'Earn 500 XP', icon: '🎓', type: 'achievement', criteria: { type: 'xp_total', threshold: 500 }, xpReward: 50, rarity: 'epic' },
    { name: 'Week Warrior', description: '7-day streak', icon: '🔥', type: 'streak', criteria: { type: 'streak', threshold: 7 }, xpReward: 150, rarity: 'epic' },
    { name: 'Legend', description: 'Earn 2000 XP', icon: '👑', type: 'achievement', criteria: { type: 'xp_total', threshold: 2000 }, xpReward: 250, rarity: 'legendary' }
  ];

  await Badge.insertMany(defaults);
  console.log('✅ Default badges seeded');
};

/* Start server */
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  initGemini();
  NotificationService.init();
  await seedAdmin();
  await seedBadges();

  server.listen(PORT, () => {
    console.log(`🚀 SmartTutor AI Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
};

start().catch(err => {
  console.error('❌ Server startup failed:', err);
  process.exit(1);
});

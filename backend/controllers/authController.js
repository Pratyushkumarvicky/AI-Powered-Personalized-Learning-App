const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { generateUserId } = require('../utils/generateId');
const NotificationService = require('../services/notificationService');

/**
 * Auth Controller - Login, Register, Profile
 */

/* POST /api/auth/register */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'student', preferredLanguage } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const uniqueUserID = generateUserId(role);

    const user = await User.create({
      name,
      email,
      password,
      role,
      uniqueUserID,
      preferredLanguage: preferredLanguage || 'en'
    });

    const token = generateToken(user._id);

    /* Log activity */
    user.activityLog.push({ action: 'register', details: 'Account created' });
    user.lastLogin = new Date();
    await user.save();

    /* Send welcome notification */
    await NotificationService.sendWelcome(user);
    await NotificationService.addNotification(user, `Welcome to SmartTutor AI, ${name}! Your ID: ${uniqueUserID}`, 'success');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

/* POST /api/auth/login */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account has been deactivated. Contact admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);

    /* Update login info */
    user.lastLogin = new Date();
    user.activityLog.push({ action: 'login', details: `Logged in at ${new Date().toISOString()}` });

    /* Update streak */
    const today = new Date().toDateString();
    const lastActive = user.progressData.lastActiveDate ? new Date(user.progressData.lastActiveDate).toDateString() : null;
    if (lastActive !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      user.progressData.streak = lastActive === yesterday ? user.progressData.streak + 1 : 1;
      user.progressData.lastActiveDate = new Date();
    }

    await user.save();

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

/* GET /api/auth/me */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId)
      .populate('enrolledCourses', 'title courseCode thumbnail')
      .populate('assignedCourses', 'title courseCode')
      .populate('badges');

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

/* PUT /api/auth/profile */
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, preferredLanguage, learningPreferences } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (preferredLanguage) updates.preferredLanguage = preferredLanguage;
    if (learningPreferences) updates.learningPreferences = learningPreferences;

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });

    res.json({ success: true, message: 'Profile updated', data: user });
  } catch (error) {
    next(error);
  }
};

/* POST /api/auth/upload-avatar */
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.userId, { profileImage: imageUrl });

    res.json({ success: true, message: 'Profile image updated', data: { profileImage: imageUrl } });
  } catch (error) {
    next(error);
  }
};

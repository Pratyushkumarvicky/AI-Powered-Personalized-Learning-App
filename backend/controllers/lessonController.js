const Lesson = require('../models/Lesson');
const TranslationService = require('../services/translationService');

/**
 * Lesson Controller - Lesson retrieval and translation
 */

/* GET /api/lessons/:id */
exports.getLessonById = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id)
      .populate('course', 'title courseCode');

    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found.' });

    /* Check for preferred language translation */
    const lang = req.query.lang || req.user?.preferredLanguage || 'en';
    let content = lesson.content;
    let title = lesson.title;

    if (lang !== 'en' && lesson.translations && lesson.translations[lang]) {
      content = lesson.translations[lang].content || content;
      title = lesson.translations[lang].title || title;
    }

    res.json({
      success: true,
      data: { ...lesson.toJSON(), title, content, requestedLanguage: lang }
    });
  } catch (error) { next(error); }
};

/* GET /api/lessons/course/:courseId */
exports.getLessonsByCourse = async (req, res, next) => {
  try {
    const lessons = await Lesson.find({ course: req.params.courseId })
      .select('title type duration order difficulty')
      .sort({ order: 1 });

    res.json({ success: true, data: lessons });
  } catch (error) { next(error); }
};

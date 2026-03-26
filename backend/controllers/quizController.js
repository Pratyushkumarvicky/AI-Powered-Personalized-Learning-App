const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');

/**
 * Quiz Controller - Quiz retrieval
 */

/* GET /api/quizzes/course/:courseId */
exports.getQuizzesByCourse = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId, isPublished: true })
      .select('title description timeLimit totalPoints passingScore maxAttempts questions');

    res.json({ success: true, data: quizzes });
  } catch (error) { next(error); }
};

/* GET /api/quizzes/:id */
exports.getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found.' });

    /* Hide correct answers for students */
    const sanitizedQuiz = quiz.toJSON();
    if (req.user.role === 'student') {
      sanitizedQuiz.questions = sanitizedQuiz.questions.map(q => {
        const { correctAnswer, ...rest } = q;
        if (rest.dragDropItems) {
          const { correctOrder, ...dragRest } = rest.dragDropItems;
          rest.dragDropItems = dragRest;
        }
        return rest;
      });
    }

    res.json({ success: true, data: sanitizedQuiz });
  } catch (error) { next(error); }
};

/* GET /api/quizzes/:id/results */
exports.getQuizResults = async (req, res, next) => {
  try {
    const filter = { quiz: req.params.id };
    if (req.user.role === 'student') filter.student = req.userId;

    const results = await QuizResult.find(filter)
      .populate('student', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: results });
  } catch (error) { next(error); }
};

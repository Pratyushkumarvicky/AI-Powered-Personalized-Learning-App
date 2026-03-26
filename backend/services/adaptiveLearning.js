const Progress = require('../models/Progress');
const QuizResult = require('../models/QuizResult');
const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Recommendation = require('../models/Recommendation');

/**
 * Adaptive Learning Engine
 * Rule-based + heuristic hybrid system for personalized learning
 */
class AdaptiveLearningService {
  /**
   * Analyze student performance and generate recommendations
   */
  static async analyzeAndRecommend(studentId, courseId) {
    try {
      const progress = await Progress.findOne({ student: studentId, course: courseId });
      const quizResults = await QuizResult.find({ student: studentId, course: courseId }).sort({ createdAt: -1 }).limit(10);
      const course = await Course.findById(courseId).populate('lessons');

      if (!progress || !course) return [];

      const recommendations = [];

      /* Analyze quiz performance */
      const avgScore = quizResults.length > 0
        ? quizResults.reduce((sum, r) => sum + r.percentage, 0) / quizResults.length
        : 0;

      const avgTimeTaken = quizResults.length > 0
        ? quizResults.reduce((sum, r) => sum + r.timeTaken, 0) / quizResults.length
        : 0;

      /* Rule 1: Difficulty adjustment */
      let newDifficulty = progress.currentDifficulty;
      if (avgScore >= 85 && quizResults.length >= 3) {
        newDifficulty = progress.currentDifficulty === 'beginner' ? 'intermediate' : 'advanced';
        recommendations.push({
          student: studentId,
          type: 'difficulty_adjustment',
          reason: `Consistently scoring ${avgScore.toFixed(1)}% — ready for ${newDifficulty} content.`,
          confidence: 0.85,
          factors: { quizScore: avgScore, attempts: quizResults.length }
        });
      } else if (avgScore < 40 && quizResults.length >= 2) {
        newDifficulty = progress.currentDifficulty === 'advanced' ? 'intermediate' : 'beginner';
        recommendations.push({
          student: studentId,
          type: 'difficulty_adjustment',
          reason: `Scoring ${avgScore.toFixed(1)}% — adjusting to ${newDifficulty} for better understanding.`,
          confidence: 0.9,
          factors: { quizScore: avgScore, attempts: quizResults.length }
        });
      }

      /* Rule 2: Weak topic detection */
      const topicScores = {};
      for (const result of quizResults) {
        for (const answer of result.answers) {
          if (!answer.isCorrect) {
            const topic = 'topic_' + answer.questionId;
            topicScores[topic] = (topicScores[topic] || 0) + 1;
          }
        }
      }

      const weakTopics = Object.entries(topicScores)
        .filter(([, count]) => count >= 2)
        .map(([topic]) => topic);

      if (weakTopics.length > 0) {
        recommendations.push({
          student: studentId,
          type: 'weak_topic',
          reason: `Found ${weakTopics.length} weak area(s) that need more practice.`,
          confidence: 0.8,
          factors: { weakTopics, quizScore: avgScore }
        });
      }

      /* Rule 3: Next lesson recommendation */
      const completedLessonIds = progress.lessonsCompleted.map(l => l.lesson.toString());
      const nextLesson = course.lessons.find(l => !completedLessonIds.includes(l._id.toString()));

      if (nextLesson) {
        recommendations.push({
          student: studentId,
          recommendedLesson: nextLesson._id,
          type: 'next_lesson',
          reason: `Continue with "${nextLesson.title}" based on your progress.`,
          confidence: 0.95,
          factors: { quizScore: avgScore, engagementTime: progress.engagementScore }
        });
      }

      /* Rule 4: Review suggestion if quiz time is too fast (potential fraud) */
      if (avgTimeTaken > 0 && avgTimeTaken < 30 && avgScore > 80) {
        recommendations.push({
          student: studentId,
          type: 'review',
          reason: 'Unusually fast quiz completion with high scores — review recommended for retention.',
          confidence: 0.6,
          factors: { timeTaken: avgTimeTaken, quizScore: avgScore }
        });
      }

      /* Save recommendations */
      if (recommendations.length > 0) {
        await Recommendation.insertMany(recommendations);
      }

      /* Update progress difficulty */
      if (newDifficulty !== progress.currentDifficulty) {
        progress.currentDifficulty = newDifficulty;
        progress.weakTopics = weakTopics;
        await progress.save();
      }

      return recommendations;
    } catch (error) {
      console.error('Adaptive learning error:', error.message);
      return [];
    }
  }

  /**
   * Calculate engagement score
   */
  static calculateEngagement(timeSpent, lessonsViewed, quizzesTaken, loginStreak) {
    const timeWeight = 0.3;
    const lessonWeight = 0.3;
    const quizWeight = 0.25;
    const streakWeight = 0.15;

    const timeScore = Math.min(timeSpent / 60, 100);
    const lessonScore = Math.min(lessonsViewed * 10, 100);
    const quizScore = Math.min(quizzesTaken * 20, 100);
    const streakScore = Math.min(loginStreak * 5, 100);

    return Math.round(
      timeScore * timeWeight +
      lessonScore * lessonWeight +
      quizScore * quizWeight +
      streakScore * streakWeight
    );
  }

  /**
   * Predict optimal difficulty for a new quiz
   */
  static async predictDifficulty(studentId, courseId) {
    const results = await QuizResult.find({ student: studentId, course: courseId })
      .sort({ createdAt: -1 }).limit(5);

    if (results.length === 0) return 'easy';

    const avgScore = results.reduce((s, r) => s + r.percentage, 0) / results.length;

    if (avgScore >= 80) return 'hard';
    if (avgScore >= 50) return 'medium';
    return 'easy';
  }
}

module.exports = AdaptiveLearningService;

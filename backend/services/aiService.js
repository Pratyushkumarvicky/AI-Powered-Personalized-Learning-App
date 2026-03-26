const { getModel, MODELS } = require('../config/gemini');
const ChatMessage = require('../models/ChatMessage');

/**
 * AI Service - Gemini Integration with retry & fallback
 */
class AIService {

  /**
   * Check if an error is a quota/rate-limit error
   */
  static isQuotaError(error) {
    const errorStr = JSON.stringify(error).toLowerCase();
    const msgStr = String(error?.message || '').toLowerCase();
    const statusCode = error?.status || error?.statusCode || error?.code || '';
    
    return (
      String(statusCode) === '429' ||
      msgStr.includes('429') ||
      msgStr.includes('quota') ||
      msgStr.includes('resource_exhausted') ||
      msgStr.includes('rate limit') ||
      msgStr.includes('too many requests') ||
      errorStr.includes('resource_exhausted') ||
      errorStr.includes('quota') ||
      errorStr.includes('"code":429') ||
      errorStr.includes('retrydelay')
    );
  }

  /**
   * Try generating content with automatic model fallback on quota errors
   */
  static async generateWithFallback(promptFn, maxRetries = 2) {
    let lastError = null;

    for (let modelIdx = 0; modelIdx < MODELS.length; modelIdx++) {
      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          const model = getModel(modelIdx);
          if (!model) throw new Error('No Gemini API key configured');

          const result = await promptFn(model);
          return result;
        } catch (error) {
          lastError = error;
          console.error(`⚠️ Gemini error [${MODELS[modelIdx]}] attempt ${attempt + 1}/${maxRetries}:`, error.message);

          if (AIService.isQuotaError(error)) {
            console.warn(`🔄 Quota hit on ${MODELS[modelIdx]}, waiting before retry...`);
            const waitMs = Math.min(2000 * Math.pow(2, attempt), 10000);
            await new Promise(resolve => setTimeout(resolve, waitMs));
            continue;
          }

          // Non-quota errors: skip to next model
          break;
        }
      }
    }

    // Mark the error as quota if it was
    if (lastError && AIService.isQuotaError(lastError)) {
      lastError._isQuota = true;
    }
    throw lastError || new Error('All Gemini models failed');
  }

  /**
   * Generate AI response for student learning assistant
   */
  static async getStudentResponse(userId, message, context = {}) {
    const systemPrompt = `You are SmartTutor AI, an intelligent learning assistant for students. 
Your role is to:
- Help students understand complex topics with clear explanations
- Solve doubts with step-by-step reasoning
- Explain lessons in simple, engaging language
- Provide examples and analogies
- Motivate students and track their learning journey
- Respond in the student's preferred language when possible
- If asked "what should I study next?" or similar, forcefully utilize the stats below to give targeted advice.

Context:
- Student is studying: ${context.courseName || 'General'}
- Current lesson: ${context.lessonTitle || 'Not specified'}
- Student level: ${context.difficulty || 'beginner'}
- Preferred language: ${context.language || 'English'}
- Total XP: ${context.totalXP || 0} (Level ${context.level || 1})
- Average Quiz Score: ${context.averageQuizScore || 0}%
- Weak Areas: ${context.weakAreas || 'None'}

Be concise, helpful, and encouraging. Use markdown formatting for better readability.`;

    try {
      const result = await AIService.generateWithFallback(async (model) => {
        const chat = model.startChat({
          history: [
            { role: 'user', parts: [{ text: 'Hello, I need help studying.' }] },
            { role: 'model', parts: [{ text: "Hello! I'm SmartTutor AI, your personal learning assistant. I'm here to help you understand concepts, solve doubts, and make learning enjoyable. What would you like to study today?" }] }
          ]
        });

        return await chat.sendMessage(`${systemPrompt}\n\nStudent's question: ${message}`);
      });

      const reply = result.response.text();

      // Save chat history (fire-and-forget)
      ChatMessage.create({
        sender: userId, message, type: 'user', channel: 'ai_chat',
        metadata: { context: context.courseName || 'general' }
      }).catch(() => {});

      ChatMessage.create({
        sender: userId, message: reply, type: 'ai', channel: 'ai_chat',
        metadata: { aiModel: 'gemini', context: context.courseName || 'general' }
      }).catch(() => {});

      return { reply, tokensUsed: reply.length };
    } catch (error) {
      console.error('❌ Gemini AI Final Error:', error.message);

      if (error._isQuota || AIService.isQuotaError(error)) {
        return {
          reply: `⚠️ **AI Quota Limit Reached**\n\nThe Google Gemini API has temporarily reached its free-tier usage limit.\n\n**What you can do:**\n• Wait 30-60 seconds and try again\n• The limit resets automatically\n• This is a Google API limit, not a SmartTutor issue\n\n_Your question was: "${message}"_`,
          tokensUsed: 0
        };
      }

      return {
        reply: `❌ **AI Service Error**\n\nI encountered an error processing your request. Please try again in a moment.\n\n_Error: ${error.message?.substring(0, 100)}_`,
        tokensUsed: 0
      };
    }
  }

  /**
   * Generate AI response for teacher assistant
   */
  static async getTeacherResponse(userId, message, context = {}) {
    const systemPrompt = `You are SmartTutor AI, a teaching assistant for educators.
Your role is to:
- Help create engaging lesson content
- Suggest quiz questions and assessments
- Provide teaching strategies and methodologies
- Analyze student performance data and suggest improvements
- Help identify common student misconceptions
- Assist with curriculum planning

Context:
- Course: ${context.courseName || 'General'}
- Number of students: ${context.studentCount || 'Unknown'}

Be professional, insightful, and practical.`;

    try {
      const result = await AIService.generateWithFallback(async (model) => {
        return await model.generateContent(`${systemPrompt}\n\nTeacher's request: ${message}`);
      });

      const reply = result.response.text();

      ChatMessage.create({
        sender: userId, message: reply, type: 'ai', channel: 'ai_chat',
        metadata: { aiModel: 'gemini', context: 'teacher_assistant' }
      }).catch(() => {});

      return { reply, tokensUsed: reply.length };
    } catch (error) {
      console.error('❌ Gemini AI Final Error:', error.message);

      if (error._isQuota || AIService.isQuotaError(error)) {
        return {
          reply: '⚠️ **AI Quota Limit Reached** — The Google Gemini API has temporarily reached its free-tier usage limit. Please wait 30-60 seconds and try again.',
          tokensUsed: 0
        };
      }

      return { reply: '❌ Teaching assistant is temporarily unavailable. Please try again.', tokensUsed: 0 };
    }
  }

  /**
   * Get AI-generated lesson explanation
   */
  static async explainLesson(lessonContent, language = 'en') {
    const langMap = { en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil', bn: 'Bengali' };
    const langName = langMap[language] || 'English';

    try {
      const result = await AIService.generateWithFallback(async (model) => {
        return await model.generateContent(
          `Explain the following lesson content in ${langName} in a simple, student-friendly way with examples:\n\n${lessonContent}`
        );
      });
      return result.response.text();
    } catch (error) {
      console.error('Lesson explanation error:', error.message);
      return null;
    }
  }
  /**
   * Generates a personalized student recommendation
   */
  static async getPersonalizedSuggestion(studentStats) {
    const systemPrompt = `You are SmartTutor's advanced AI recommendation engine.
Analyze the following student performance data and provide a highly personalized learning plan.
Student Stats:
- Average Quiz Score: ${studentStats.averageScore}%
- Total XP: ${studentStats.totalXP}
- Quizzes Completed: ${studentStats.quizzesCompleted}
- Lessons Completed: ${studentStats.lessonsCompleted}

You MUST return a valid JSON object matching this exact structure, with no markdown formatting or extra text:
{
  "nextTopics": ["Topic 1", "Topic 2"],
  "weakAreas": ["Area 1", "Area 2"],
  "studyPlan": "A 2-3 sentence personalized actionable plan.",
  "aiMessage": "A motivating message talking directly to the student."
}`;

    try {
      const result = await AIService.generateWithFallback(async (model) => {
        return await model.generateContent(systemPrompt);
      });
      
      let text = result.response.text();
      // Strip out markdown code blocks if gemini returned them
      text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(text);
    } catch (error) {
      console.error('AI Suggestion error:', error.message);
      return null;
    }
  }
}

module.exports = AIService;

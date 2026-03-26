/**
 * Translation service using Gemini for dynamic content translation
 */
const { getModel } = require('../config/gemini');

const SUPPORTED_LANGUAGES = {
  en: 'English',
  hi: 'Hindi',
  te: 'Telugu',
  ta: 'Tamil',
  bn: 'Bengali'
};

class TranslationService {
  /**
   * Translate text to a target language using Gemini
   */
  static async translate(text, targetLang) {
    if (targetLang === 'en' || !text) return text;

    const model = getModel();
    if (!model) return text;

    const langName = SUPPORTED_LANGUAGES[targetLang];
    if (!langName) return text;

    try {
      const result = await model.generateContent(
        `Translate the following text to ${langName}. Return only the translation, no explanations:\n\n${text}`
      );
      return result.response.text();
    } catch (error) {
      console.error('Translation error:', error.message);
      return text;
    }
  }

  static getSupportedLanguages() {
    return SUPPORTED_LANGUAGES;
  }
}

module.exports = TranslationService;

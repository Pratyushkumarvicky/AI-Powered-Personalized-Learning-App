const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
let model = null;

const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];

const initGemini = () => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY not set. AI features will be unavailable.');
    return null;
  }
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: MODELS[0] });
  console.log(`✅ Gemini AI initialized with model: ${MODELS[0]}`);
  return model;
};

const getModel = (modelIndex = 0) => {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) return null;
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  const modelName = MODELS[modelIndex] || MODELS[0];
  return genAI.getGenerativeModel({ model: modelName });
};

const getGenAI = () => genAI;

module.exports = { initGemini, getModel, getGenAI, MODELS };

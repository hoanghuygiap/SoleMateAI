const { GoogleGenAI } = require('@google/genai');

if (!process.env.GEMINI_API_KEY) {
    throw new Error('Thiếu GEMINI_API_KEY trong file .env');
}

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const GEMINI_MODEL =
    process.env.GEMINI_MODEL || 'gemini-3.5-flash';

module.exports = {
    genAI,
    GEMINI_MODEL
};
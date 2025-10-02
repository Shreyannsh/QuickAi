/**
 * AI Response Service
 * Uses Bacon Ipsum API for dummy AI responses
 */

import axios from 'axios';

const BACON_API_URL = 'https://baconipsum.com/api/?type=meat-and-filler&sentences=1';

/**
 * Generate AI response using Bacon Ipsum API
 * @param {string} userMessage - The user's message (not used for dummy response)
 * @param {Array} conversationHistory - Previous messages for context (not used for dummy response)
 * @returns {Promise<string>} AI generated response
 */
export const generateGeminiResponse = async (userMessage, conversationHistory = []) => {
  try {
    const response = await axios.get(BACON_API_URL);
    
    if (!response.data || !Array.isArray(response.data) || response.data.length === 0) {
      throw new Error('No response generated from API');
    }

    return response.data[0]; // Return the first sentence from the array
  } catch (error) {
    // Fallback response if API fails
    return "I'm sorry, I'm having trouble generating a response right now. Please try again later.";
  }
};


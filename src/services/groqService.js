const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Stream response from Groq API
 * @param {Array} messages - Chat history and system prompt
 * @param {Function} onToken - Callback for each token chunk
 * @param {Function} onComplete - Callback for full response completion
 */
const streamChat = async (messages, onToken, onComplete) => {
  try {
    const stream = await groq.chat.completions.create({
      messages,
      model: 'llama3-70b-8192',
      temperature: 0.1,
      max_tokens: 1024,
      top_p: 1,
      stream: true,
    });

    let fullText = '';
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullText += content;
        onToken(content);
      }
    }

    onComplete(fullText);
  } catch (error) {
    console.error('Groq API Error:', error);
    
    // Handle specific error cases
    if (error.status === 429) {
      const err = new Error('Rate limit exceeded on AI service');
      err.code = 'GROQ_RATE_LIMIT';
      throw err;
    }
    
    throw new Error('Failed to communicate with AI service');
  }
};

module.exports = {
  streamChat
};

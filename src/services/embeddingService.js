const axios = require('axios');
require('dotenv').config();

const HF_API_URL = 'https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2';
const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;

/**
 * Generate embedding for a single text using HuggingFace Inference API
 * @param {string} text 
 * @param {number} retries 
 */
const generateEmbedding = async (text, retries = 3) => {
  try {
    const response = await axios.post(
      HF_API_URL,
      { inputs: text },
      {
        headers: { Authorization: `Bearer ${HF_API_KEY}` },
        timeout: 30000
      }
    );

    // MiniLM returns an array of numbers
    return response.data;
  } catch (error) {
    if (retries > 0 && (error.response?.status === 503 || error.code === 'ECONNABORTED')) {
      const delay = Math.pow(2, 4 - retries) * 1000;
      console.log(`Retrying embedding generation... ${retries} attempts left. Delay: ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return generateEmbedding(text, retries - 1);
    }
    console.error('HuggingFace API Error:', error.response?.data || error.message);
    throw new Error('Failed to generate embeddings');
  }
};

/**
 * Generate embeddings for a batch of texts
 * @param {string[]} texts 
 */
const generateBatchEmbeddings = async (texts) => {
  const embeddings = [];
  // Process sequentially or in small chunks to avoid rate limits
  for (const text of texts) {
    const embedding = await generateEmbedding(text);
    embeddings.push(embedding);
  }
  return embeddings;
};

module.exports = {
  generateEmbedding,
  generateBatchEmbeddings
};

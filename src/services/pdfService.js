const pdfParse = require('pdf-parse');

/**
 * Extract text and metadata from PDF buffer
 * @param {Buffer} buffer 
 */
const extractText = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return {
      text: data.text,
      pageCount: data.numpages,
      info: data.info
    };
  } catch (error) {
    console.error('PDF Parse Error:', error.message);
    throw new Error('Failed to extract text from PDF');
  }
};

/**
 * Split text into overlapping chunks
 * @param {string} text 
 * @param {number} chunkSize - Rough character count for 500 tokens
 * @param {number} overlap - Rough character count for 50 tokens
 */
const chunkText = (text, chunkSize = 2000, overlap = 200) => {
  const chunks = [];
  const cleanText = text.replace(/\s+/g, ' ').trim();
  
  let start = 0;
  let index = 0;

  while (start < cleanText.length) {
    let end = start + chunkSize;
    
    // Adjust end to not cut in the middle of a word if possible
    if (end < cleanText.length) {
      const lastSpace = cleanText.lastIndexOf(' ', end);
      if (lastSpace > start) {
        end = lastSpace;
      }
    }

    const content = cleanText.substring(start, end).trim();
    if (content) {
      chunks.push({
        content,
        chunkIndex: index++,
        pageNumber: null // pdf-parse doesn't easily provide page numbers per chunk without complex logic
      });
    }

    start = end - overlap;
    if (start >= cleanText.length - overlap) break;
  }

  return chunks;
};

module.exports = {
  extractText,
  chunkText
};

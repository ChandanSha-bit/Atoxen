const Tesseract = require('tesseract.js');
const path = require('path');

/**
 * Extract text from an image using Tesseract OCR
 * @param {string} imagePath - Path to the image file
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromImage(imagePath) {
  try {
    console.log(`[OCR] Processing image: ${imagePath}`);

    const result = await Tesseract.recognize(imagePath, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`[OCR] Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = result.data.text;
    console.log(`[OCR] Extracted ${text.length} characters`);
    return text;
  } catch (error) {
    console.error('[OCR] Error extracting text:', error.message);
    throw new Error(`OCR processing failed: ${error.message}`);
  }
}

module.exports = { extractTextFromImage };

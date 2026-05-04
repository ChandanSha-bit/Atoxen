/**
 * Clean and normalize raw OCR text
 * @param {string} rawText - Raw text from OCR
 * @returns {string} - Cleaned text
 */
function cleanText(rawText) {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[^\x20-\x7E\n]/g, ' ') // Remove non-ASCII characters
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Find the ingredients section in the extracted text
 * @param {string} text - Cleaned text
 * @returns {string} - Ingredients section text
 */
function findIngredientsSection(text) {
  const lowerText = text.toLowerCase();

  // Common ingredient section headers
  const headers = [
    'ingredients:',
    'ingredients ',
    'ingredient list:',
    'contains:',
    'composition:',
    'active ingredients:',
    'inactive ingredients:',
    'other ingredients:',
  ];

  let startIndex = -1;
  for (const header of headers) {
    const idx = lowerText.indexOf(header);
    if (idx !== -1) {
      startIndex = idx + header.length;
      break;
    }
  }

  if (startIndex === -1) {
    // No header found, try to use the full text
    return text;
  }

  // Find the end of the ingredients section
  const endMarkers = [
    'directions',
    'warnings',
    'storage',
    'keep out',
    'manufactured',
    'distributed',
    'net weight',
    'nutrition facts',
    'supplement facts',
    'drug facts',
  ];

  let endIndex = text.length;
  const sectionText = lowerText.slice(startIndex);

  for (const marker of endMarkers) {
    const idx = sectionText.indexOf(marker);
    if (idx !== -1 && idx < endIndex - startIndex) {
      endIndex = startIndex + idx;
    }
  }

  return text.slice(startIndex, endIndex);
}

/**
 * Parse ingredient names from the ingredients section text
 * @param {string} ingredientsText - Text containing ingredient list
 * @returns {string[]} - Array of ingredient names
 */
function parseIngredients(ingredientsText) {
  // Split by common delimiters: comma, semicolon, bullet points, newlines
  const raw = ingredientsText
    .replace(/[•·\-–—]/g, ',') // Replace bullet points and dashes with commas
    .replace(/\n+/g, ',')
    .split(/[,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 1 && item.length < 100); // Filter out too short or too long strings

  // Remove duplicates (case-insensitive)
  const seen = new Set();
  const unique = [];
  for (const item of raw) {
    const lower = item.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      unique.push(item);
    }
  }

  // Filter out obvious non-ingredient strings
  const noisePatterns = [
    /^\d+(\.\d+)?(%|mg|g|ml|oz|lb)?$/, // Pure numbers/measurements
    /^(and|or|with|from|of|the|a|an)$/i, // Common words
    /^\s*$/, // Empty strings
  ];

  return unique.filter(
    (item) => !noisePatterns.some((pattern) => pattern.test(item.trim()))
  );
}

/**
 * Full pipeline: raw OCR text → cleaned ingredient list
 * @param {string} rawText - Raw OCR text
 * @returns {string[]} - Parsed ingredient names
 */
function processOCRText(rawText) {
  const cleaned = cleanText(rawText);
  const section = findIngredientsSection(cleaned);
  const ingredients = parseIngredients(section);
  return ingredients;
}

module.exports = { processOCRText, cleanText, findIngredientsSection, parseIngredients };

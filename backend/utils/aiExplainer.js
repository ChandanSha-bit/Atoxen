const { GoogleGenerativeAI } = require('@google/generative-ai');
const Ingredient = require('../models/Ingredient');

// ── Initialize Gemini ──
let geminiClient = null;
function getGeminiClient() {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'your_gemini_api_key_here') return null;
    geminiClient = new GoogleGenerativeAI(key);
  }
  return geminiClient;
}

/**
 * Generate a structured analysis using Gemini
 * Returns { explanation, status, description, sideEffects }
 */
async function generateExplanation(ingredient) {
  // ── 1. Check Database First (Self-Learning Logic) ──
  try {
    const existing = await Ingredient.findOne({
      $or: [
        { name: ingredient.name.toLowerCase() },
        { aliases: ingredient.name.toLowerCase() }
      ]
    });

    if (existing && existing.explanation) {
      console.log(`[AI] Cache hit for "${ingredient.name}" (Database)`);
      return {
        explanation: existing.explanation,
        status:      existing.safety || ingredient.status,
        description: existing.description || ingredient.description,
        sideEffects: existing.sideEffects || ingredient.sideEffects
      };
    }
  } catch (err) {
    console.error(`[AI] DB Check error:`, err.message);
  }

  // ── 2. Call Gemini if not in DB ──
  const genAI = getGeminiClient();
  if (!genAI) {
    return {
      explanation: generateFallbackExplanation(ingredient),
      status:      ingredient.status
    };
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    
    const prompt = `Analyze the product ingredient: "${ingredient.name}".
    Provide a professional safety assessment for a consumer health app.
    
    Return JSON with these fields:
    - "status": One of ["Safe", "Moderate", "Harmful"]
    - "explanation": 1-2 simple, friendly sentences for a non-expert.
    - "description": Technical description of what it is.
    - "sideEffects": Possible side effects if any.
    
    Current known info (may be empty):
    - Status: ${ingredient.status}
    - Description: ${ingredient.description}
    - Side effects: ${ingredient.sideEffects}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const jsonStr = response.text().trim();
    
    const aiResult = JSON.parse(jsonStr);

    if (aiResult) {
      // ── 3. Save to Database (Learning for next time) ──
      try {
        await Ingredient.findOneAndUpdate(
          { name: ingredient.name.toLowerCase() },
          { 
            name:        ingredient.name.toLowerCase(),
            safety:      aiResult.status || 'Safe',
            description: aiResult.description || 'Verified via AI',
            sideEffects: aiResult.sideEffects || 'None reported.',
            explanation: aiResult.explanation 
          },
          { upsert: true, new: true }
        );
        console.log(`[AI] Learned new ingredient: ${ingredient.name} (${aiResult.status})`);
      } catch (dbErr) {
        console.error(`[AI] Failed to save learned ingredient:`, dbErr.message);
      }
      return {
        explanation: aiResult.explanation,
        status:      aiResult.status,
        description: aiResult.description,
        sideEffects: aiResult.sideEffects
      };
    }
  } catch (error) {
    console.error(`[AI] Gemini Error for ${ingredient.name}:`, error.message);
  }

  return {
    explanation: generateFallbackExplanation(ingredient),
    status:      ingredient.status
  };
}

/**
 * Simple fallback explanation
 */
function generateFallbackExplanation(ingredient) {
  const statusMessages = {
    Safe: `${ingredient.name} is generally safe for most people.`,
    Moderate: `${ingredient.name} is mostly safe but might cause issues for sensitive individuals.`,
    Harmful: `${ingredient.name} is flagged due to potential health concerns.`,
    Unknown: `${ingredient.name} was not found in our primary database.`,
  };
  return statusMessages[ingredient.status] || `${ingredient.name} analysis complete.`;
}

/**
 * Process all ingredients with AI explanations and updated status
 */
async function addExplanations(analyzedIngredients) {
  const withExplanations = await Promise.all(
    analyzedIngredients.map(async (ingredient) => {
      const aiData = await generateExplanation(ingredient);
      return { 
        ...ingredient, 
        explanation: aiData.explanation,
        status:      aiData.status || ingredient.status,
        description: aiData.description || ingredient.description,
        sideEffects: aiData.sideEffects || ingredient.sideEffects
      };
    })
  );
  return withExplanations;
}

module.exports = { addExplanations, generateExplanation };

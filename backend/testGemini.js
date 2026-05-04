const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function run() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // We can't easily list models without googleapis package, but we can try basic gemini-1.5-flash.
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    await model.generateContent("hello");
    console.log("gemini-1.5-flash works");
  } catch(e) {
    console.error("1.5-flash error:", e.message);
  }
}
run();

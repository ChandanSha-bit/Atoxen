# 🔍 SafeScan AI — Ingredient Safety Analyzer

An AI-powered full-stack web application that analyzes product ingredients from images using OCR and AI.

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm v9+
- (Optional) OpenAI API key for AI explanations

---

### 1. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` and add your OpenAI API key (optional — fallback explanations work without it):
```
OPENAI_API_KEY=sk-your-key-here
```

Start the backend:
```bash
npm run dev     # development (with nodemon)
npm start       # production
```

Backend runs at: **http://localhost:5000**

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🏗️ Architecture

```
SafeScan/
├── backend/
│   ├── data/
│   │   └── ingredients.json      # 50+ ingredient database
│   ├── routes/
│   │   └── analyze.js            # POST /analyze endpoint
│   ├── utils/
│   │   ├── ocr.js                # Tesseract.js OCR
│   │   ├── textProcessor.js      # Text cleaning & parsing
│   │   ├── ingredientMatcher.js  # DB matching & scoring
│   │   └── aiExplainer.js        # OpenAI explanations
│   ├── uploads/                  # Temp upload directory
│   ├── server.js                 # Express server
│   └── .env                      # Environment variables
│
└── frontend/
    └── src/
        ├── components/
        │   ├── Header.jsx
        │   ├── ImageUploader.jsx  # Drag & drop upload
        │   ├── LoadingScreen.jsx  # Animated progress
        │   ├── ResultsPanel.jsx   # Results with filters
        │   ├── SafetyScore.jsx    # Score + Pie chart
        │   ├── IngredientCard.jsx # Per-ingredient card
        │   └── HistoryPanel.jsx   # Scan history
        ├── store/
        │   └── useScanStore.js    # Zustand global state
        ├── App.jsx
        └── index.css
```

## 🔌 API

### `POST /analyze`
Upload a product image for ingredient analysis.

**Request:** `multipart/form-data` with `image` field (JPEG/PNG/WEBP, max 10MB)

**Response:**
```json
{
  "success": true,
  "ingredients": [
    {
      "name": "paraben",
      "rawName": "Paraben",
      "status": "Harmful",
      "description": "A preservative...",
      "sideEffects": "Linked to hormonal disruption...",
      "explanation": "Paraben may affect hormone balance...",
      "matched": true
    }
  ],
  "score": 65,
  "summary": { "total": 10, "safe": 5, "moderate": 3, "harmful": 2, "unknown": 0 },
  "disclaimer": "..."
}
```

### `GET /health`
Health check endpoint.

## 🧠 Scoring Logic

| Status   | Points |
|----------|--------|
| Safe     | 2      |
| Moderate | 1      |
| Harmful  | 0      |

Final score = `(total points / max points) × 100`

## ⚠️ Disclaimer

This application provides AI-based analysis for **informational purposes only**. Always consult a healthcare professional for medical advice.

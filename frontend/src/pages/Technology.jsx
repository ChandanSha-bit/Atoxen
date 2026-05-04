import { Link } from 'react-router-dom';
import AtoxenLogo from '../components/AtoxenLogo';

const stack = [
  { icon: 'photo_camera',     label: 'Image Capture',    tech: 'Browser File API',   desc: 'Accepts JPEG, PNG, WEBP, BMP up to 10MB. Validates type and size client-side before upload.' },
  { icon: 'document_scanner', label: 'OCR Engine',       tech: 'Tesseract.js v5',    desc: 'LSTM-based neural OCR running in WebAssembly. Extracts ingredient text with high accuracy from product labels.' },
  { icon: 'text_fields',      label: 'NLP Processing',   tech: 'Custom Parser',      desc: 'Regex + heuristic pipeline that identifies ingredient sections, splits by delimiters, and removes noise.' },
  { icon: 'database',         label: 'Ingredient DB',    tech: 'JSON + Fuzzy Match', desc: '50+ curated ingredients with safety levels, descriptions, side effects, and alias matching.' },
  { icon: 'smart_toy',        label: 'AI Explanations',  tech: 'OpenAI GPT-3.5',     desc: 'Generates beginner-friendly, 1-2 sentence explanations for each ingredient. Falls back gracefully if API unavailable.' },
  { icon: 'bar_chart',        label: 'Scoring Engine',   tech: 'Custom Algorithm',   desc: 'Safe=2pts, Moderate=1pt, Harmful=0pts. Normalized to 0-100 percentage across all matched ingredients.' },
  { icon: 'storage',          label: 'State Management', tech: 'Zustand + persist',  desc: 'Lightweight global state with localStorage persistence for scan history. No backend database required.' },
  { icon: 'web',              label: 'Frontend',         tech: 'React 18 + Vite',    desc: 'Component-based UI with Tailwind CSS, Recharts for visualization, and React Router for navigation.' },
];

export default function Technology() {
  return (
    <div className="min-h-screen bg-surface-bright">
      <div className="border-b border-outline-variant/30 bg-white px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/"><AtoxenLogo size={36} /></Link>
          <Link to="/" className="text-[13px] font-medium text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Home
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/8 border border-secondary/20 text-secondary text-[12px] font-semibold tracking-wide uppercase mb-6">
          <span className="material-symbols-outlined text-[14px]">biotech</span>
          Platform
        </div>

        <h1 className="text-[40px] font-semibold tracking-tight text-primary mb-4">Technology Stack</h1>
        <p className="text-[17px] text-on-surface-variant max-w-2xl leading-relaxed mb-16">
          Atoxen is built on a modern, open-source foundation. Every layer is chosen for accuracy, speed, and privacy.
        </p>

        {/* Architecture diagram */}
        <div className="bg-primary rounded-2xl p-8 mb-12">
          <h2 className="text-white text-[18px] font-semibold mb-6">Analysis Pipeline</h2>
          <div className="flex flex-wrap items-center gap-3">
            {['Image Upload', '→', 'OCR', '→', 'Text Parse', '→', 'DB Match', '→', 'AI Explain', '→', 'Score & Report'].map((step, i) => (
              step === '→' ? (
                <span key={i} className="text-secondary text-[20px] font-bold">→</span>
              ) : (
                <span key={i} className="bg-white/10 text-white text-[13px] font-medium px-3 py-1.5 rounded-lg border border-white/10">
                  {step}
                </span>
              )
            ))}
          </div>
        </div>

        {/* Stack grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {stack.map(({ icon, label, tech, desc }) => (
            <div key={label} className="bg-white border border-outline-variant/40 rounded-xl p-5 flex gap-4 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-secondary text-[20px]">{icon}</span>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-[14px] font-semibold text-primary">{label}</h3>
                  <span className="text-[11px] bg-surface-container text-on-surface-variant px-2 py-0.5 rounded-full font-medium">{tech}</span>
                </div>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

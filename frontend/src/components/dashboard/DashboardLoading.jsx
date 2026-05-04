import { useEffect, useState } from 'react';

const STEPS = [
  { icon: 'photo_camera',     label: 'Processing image...',           pct: 15 },
  { icon: 'document_scanner', label: 'Extracting text via OCR...',    pct: 40 },
  { icon: 'biotech',          label: 'Identifying ingredients...',     pct: 60 },
  { icon: 'troubleshoot',     label: 'Analyzing safety levels...',     pct: 80 },
  { icon: 'smart_toy',        label: 'Generating AI explanations...', pct: 95 },
];

export default function DashboardLoading() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    let elapsed = 0;
    const durations = [2000, 4000, 2000, 2000, 2000];
    const timers = durations.map((d, i) => {
      const t = setTimeout(() => setStep(i), elapsed);
      elapsed += d;
      return t;
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  const progress = STEPS[step]?.pct ?? 95;

  return (
    <div className="bg-white rounded-xl border border-outline-variant shadow-[0px_4px_24px_rgba(0,0,0,0.04)] p-10 max-w-xl mx-auto">
      {/* Icon */}
      <div className="flex justify-center mb-8">
        <div className="w-20 h-20 rounded-2xl bg-primary-container/10 border border-primary-container/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary-container text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            {STEPS[step]?.icon}
          </span>
        </div>
      </div>

      <h2 className="text-[20px] font-semibold text-on-surface text-center mb-1">Running Diagnostic Analysis</h2>
      <p className="text-[14px] text-on-surface-variant text-center mb-8">This may take up to a minute for OCR processing</p>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[12px] font-bold text-slate-400 uppercase tracking-wider">Progress</span>
          <span className="text-[12px] font-bold text-secondary">{progress}%</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-secondary rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Steps list */}
      <div className="border border-slate-100 rounded-xl overflow-hidden">
        {STEPS.map((s, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-5 py-3.5 transition-all duration-300
              ${i < STEPS.length - 1 ? 'border-b border-slate-100' : ''}
              ${i === step ? 'bg-secondary/5' : ''}`}
          >
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all
              ${i < step ? 'bg-secondary/10' : i === step ? 'bg-secondary/10' : 'bg-slate-100'}`}>
              {i < step ? (
                <span className="material-symbols-outlined text-secondary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              ) : i === step ? (
                <svg className="animate-spin w-4 h-4 text-secondary" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <span className="material-symbols-outlined text-slate-400 text-[16px]">{s.icon}</span>
              )}
            </div>
            <span className={`text-[13px] flex-1 transition-colors
              ${i === step ? 'text-on-surface font-semibold' : i < step ? 'text-secondary' : 'text-slate-400'}`}>
              {s.label}
            </span>
            {i < step && <span className="text-[11px] font-bold text-secondary">Done</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

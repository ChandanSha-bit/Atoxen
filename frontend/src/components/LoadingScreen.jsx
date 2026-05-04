import { useEffect, useState } from 'react';

const steps = [
  { icon: 'photo_camera',      label: 'Processing image...',              duration: 2000 },
  { icon: 'document_scanner',  label: 'Extracting text via OCR...',       duration: 4000 },
  { icon: 'biotech',           label: 'Identifying ingredients...',        duration: 2000 },
  { icon: 'troubleshoot',      label: 'Analyzing safety levels...',        duration: 2000 },
  { icon: 'smart_toy',         label: 'Generating AI explanations...',     duration: 2000 },
];

export default function LoadingScreen() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    let elapsed = 0;
    const timers = steps.map((step, index) => {
      const t = setTimeout(() => setCurrentStep(index), elapsed);
      elapsed += step.duration;
      return t;
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  const progress = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <div className="max-w-xl mx-auto animate-fade-in" role="status" aria-live="polite">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-secondary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            {steps[currentStep]?.icon}
          </span>
        </div>
        <h2 className="text-h3 text-primary mb-2">Running Diagnostic Analysis</h2>
        <p className="text-body-sm text-on-surface-variant">This may take up to a minute for OCR processing</p>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-label-sm text-on-surface-variant">Progress</span>
          <span className="text-label-sm text-secondary">{progress}%</span>
        </div>
        <div className="h-1 bg-surface-container rounded-full overflow-hidden">
          <div
            className="h-full bg-secondary rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="border border-outline-variant rounded-xl overflow-hidden bg-white">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`flex items-center gap-4 px-5 py-4 transition-all duration-300
              ${index < steps.length - 1 ? 'border-b border-outline-variant/50' : ''}
              ${index === currentStep ? 'bg-secondary/5' : ''}`}
          >
            {/* Status icon */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300
              ${index < currentStep
                ? 'bg-secondary/10'
                : index === currentStep
                ? 'bg-secondary/10'
                : 'bg-surface-container'}`}
            >
              {index < currentStep ? (
                <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              ) : index === currentStep ? (
                <svg className="animate-spin w-4 h-4 text-secondary" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">{step.icon}</span>
              )}
            </div>

            {/* Label */}
            <span className={`text-body-sm flex-1 transition-colors duration-300
              ${index === currentStep ? 'text-primary font-medium' : index < currentStep ? 'text-secondary' : 'text-on-surface-variant/50'}`}>
              {step.label}
            </span>

            {/* Done check */}
            {index < currentStep && (
              <span className="text-label-sm text-secondary">Done</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

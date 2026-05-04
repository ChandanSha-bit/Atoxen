import { useEffect, useRef } from 'react';

/* Tiny animated counter hook */
function useCounter(target, duration = 1400) {
  const ref = useRef(null);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      if (ref.current) ref.current.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
    };
    const raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return ref;
}

/* Floating stat pill */
function StatPill({ icon, value, label, delay = '0ms' }) {
  return (
    <div
      className="flex items-center gap-3 bg-white/95 backdrop-blur-xl border border-white/70
                 rounded-2xl px-4 py-3 shadow-[0_8px_32px_rgba(0,22,36,0.12)]
                 animate-float"
      style={{ animationDelay: delay }}
    >
      <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
        <span
          className="material-symbols-outlined text-secondary text-[20px]"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
      </div>
      <div>
        <p className="text-[15px] font-semibold text-primary leading-none">{value}</p>
        <p className="text-[11px] text-on-surface-variant mt-0.5 leading-none">{label}</p>
      </div>
    </div>
  );
}

export default function HeroSection({ onStartScan }) {
  const dbRef    = useCounter(14);
  const accRef   = useCounter(99.8, 1800);
  const scanRef  = useCounter(50000, 2000);

  return (
    <>
      {/* ── Keyframes injected once ── */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-8px); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(-1deg); }
          50%       { transform: translateY(-12px) rotate(1deg); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(1);   opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes scan-line {
          0%   { top: 8%;  opacity: 1; }
          50%  { top: 88%; opacity: 1; }
          100% { top: 8%;  opacity: 1; }
        }
        .animate-float      { animation: float     3.5s ease-in-out infinite; }
        .animate-float-slow { animation: floatSlow 5s   ease-in-out infinite; }
        .animate-scan-line  { animation: scan-line 2.8s ease-in-out infinite; }
        .animate-pulse-ring { animation: pulse-ring 2s  ease-out  infinite; }
      `}</style>

      <section className="relative overflow-hidden bg-surface-bright min-h-[92vh] flex items-center">
        {/* ... (background remains same) ... */}
        <div className="absolute inset-0 bg-clinical-pattern opacity-40" />
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none" style={{ background: 'rgba(0,108,73,0.06)' }} />
        <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none" style={{ background: 'rgba(0,22,36,0.04)' }} />
        <div className="absolute inset-0 bg-gradient-to-b from-surface-bright/0 via-surface-bright/60 to-surface-bright pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-32 w-full">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* ── LEFT: Copy ── */}
            <div className="space-y-6 lg:space-y-8 text-center lg:text-left">

              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                              border border-secondary/20 text-secondary
                              text-[12px] lg:text-[12.5px] font-semibold tracking-wide uppercase"
                   style={{ background: 'rgba(0,108,73,0.08)' }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary" />
                </span>
                Clinical Grade Diagnostics
              </div>

              {/* Headline */}
              <div>
                <h1 className="text-[38px] sm:text-[48px] lg:text-[60px] font-semibold leading-[1.1] lg:leading-[1.08] tracking-[-0.03em] text-primary">
                  Absolute<br />
                  <span className="relative inline-block">
                    Clarity.
                    <svg className="absolute -bottom-2 left-0 w-full" height="6" viewBox="0 0 200 6" preserveAspectRatio="none">
                      <path d="M0 5 Q50 0 100 4 Q150 8 200 3" stroke="#006c49" strokeWidth="3" fill="none" strokeLinecap="round"/>
                    </svg>
                  </span>
                  <br />
                  <span className="text-secondary">Zero Compromise.</span>
                </h1>
              </div>

              {/* Body */}
              <p className="text-[15px] lg:text-[17px] text-on-surface-variant leading-[1.6] lg:leading-[1.7] max-w-[480px] mx-auto lg:mx-0">
                Advanced AI-powered ingredient analysis for food, cosmetics, and personal care.
                Designed for healthcare professionals demanding peer-reviewed accuracy.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <button
                  onClick={onStartScan}
                  className="group relative flex items-center gap-3 text-white
                             text-[14.5px] font-bold py-4 px-9 rounded-full overflow-hidden
                             shadow-[0_8px_32px_rgba(26,111,212,0.25)]
                             hover:shadow-[0_12px_40px_rgba(26,111,212,0.4)]
                             hover:-translate-y-0.5 transition-all duration-200 w-full sm:w-auto justify-center"
                  style={{ background: 'linear-gradient(135deg, #1a6fd4 0%, #006c49 100%)' }}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent
                                   -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="material-symbols-outlined text-white text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    document_scanner
                  </span>
                  Get Started
                </button>

                <a
                  href="#workflow"
                  className="flex items-center gap-2 bg-white border border-outline-variant text-on-surface
                             text-[14px] font-medium py-4 px-8 rounded-full
                             hover:border-primary/30 hover:bg-surface-container-low hover:-translate-y-0.5
                             transition-all duration-200 w-full sm:w-auto justify-center"
                >
                  View Methodology
                  <span className="material-symbols-outlined text-[18px] text-on-surface-variant">arrow_forward</span>
                </a>
              </div>

              {/* Micro stats row */}
              <div className="flex items-center gap-6 justify-center lg:justify-start pt-2">
                {[
                  { ref: dbRef,   suffix: '',  label: 'Clinical Databases' },
                  { ref: accRef,  suffix: '%', label: 'Accuracy Rate' },
                  { ref: scanRef, suffix: '+', label: 'Scans Completed' },
                ].map(({ ref, suffix, label }, i) => (
                  <div key={i} className={`text-center ${i > 0 ? 'border-l border-outline-variant/40 pl-6' : ''}`}>
                    <p className="text-[22px] font-semibold text-primary leading-none">
                      <span ref={ref}>0</span>{suffix}
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-1 leading-none">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── RIGHT: Visual ── */}
            <div className="relative flex items-center justify-center lg:justify-end">

              {/* Outer glow ring */}
              <div className="absolute w-[420px] h-[420px] rounded-full border border-secondary/10 animate-pulse-ring" />
              <div className="absolute w-[380px] h-[380px] rounded-full border border-secondary/8" />

              {/* Main phone card */}
              <div className="relative w-full max-w-[440px] animate-float-slow">
                <div className="relative rounded-[28px] overflow-hidden
                                shadow-[0_32px_80px_rgba(0,22,36,0.18),0_8px_24px_rgba(0,22,36,0.10)]
                                border border-white/60 bg-white p-3">

                  {/* Image */}
                  <div className="rounded-[20px] overflow-hidden aspect-[4/3] bg-primary/5 relative">
                    {/* Scan line animation */}
                    <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-secondary to-transparent z-20 animate-scan-line opacity-80" />

                    <img
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3D0odkISWLN_GzQHIIULAKip7xxsj_11-W66ejNaQ7ow3-5I-2b2GiNS8k6QmK4G5zlSuWc9uHVfirl3U7JHAVEGZjouCYcBUyq4P5axl1s0tRa2K5cG20Dosz8kjkYTIHsiAWs4-fUzY13ZbuG6fn0qVss_-hHIqQU87V9dT9TB4JMLIwwZCylmGtNdZMErwmo2n5VN5lAnCusNsthuK1SHO_B6khrraHxigTQps4KcE_5a6IFRmgVV3RrgjfQ7NxalozILruuO_"
                      alt="AI Scan Interface"
                      className="w-full h-full object-cover"
                    />

                    {/* Corner brackets overlay */}
                    <div className="absolute inset-4 z-10 pointer-events-none">
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-secondary rounded-tl-sm" />
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-secondary rounded-tr-sm" />
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-secondary rounded-bl-sm" />
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-secondary rounded-br-sm" />
                    </div>
                  </div>

                  {/* Diagnostic Complete card */}
                  <div className="mt-3 flex items-center gap-3 px-4 py-3.5 bg-surface-bright rounded-[16px] border border-outline-variant/30">
                    <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                      <span
                        className="material-symbols-outlined text-secondary text-[22px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        health_metrics
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-semibold text-primary">Diagnostic Complete</p>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">Validated against 14 clinical databases</p>
                    </div>
                    <div className="flex items-center gap-1 bg-secondary/10 text-secondary text-[11px] font-semibold px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                      Safe
                    </div>
                  </div>
                </div>

                <div className="absolute -left-12 top-12 animate-float" style={{ animationDelay: '0.3s' }}>
                  <StatPill icon="verified" value="99.8%" label="Accuracy Rate" />
                </div>

                <div className="absolute -right-10 top-1/2 -translate-y-1/2 animate-float" style={{ animationDelay: '0.9s' }}>
                  <StatPill icon="science" value="50K+" label="Scans Done" />
                </div>

                <div className="absolute -left-8 bottom-16 animate-float" style={{ animationDelay: '1.5s' }}>
                  <StatPill icon="database" value="14 DBs" label="Cross-validated" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}

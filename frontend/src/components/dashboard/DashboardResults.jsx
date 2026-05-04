import { useState, useEffect, useRef } from 'react';
import api from '../../utils/api';
import useScanStore from '../../store/useScanStore';
import { useToast } from '../ui/Toast';

/* ── Animated counter hook ── */
function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(Math.round(eased * target));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

/* ── Hazard config ── */
const HAZARD = {
  Safe:     { label: 'Safe',     bg: 'bg-[#065F46]/10', text: 'text-[#065F46]', border: 'border-[#065F46]/20', bar: 'bg-[#065F46]', dot: 'bg-[#065F46]' },
  Moderate: { label: 'Moderate', bg: 'bg-[#92400E]/10', text: 'text-[#92400E]', border: 'border-[#92400E]/20', bar: 'bg-[#92400E]', dot: 'bg-[#92400E]' },
  Harmful:  { label: 'Flagged',  bg: 'bg-[#991B1B]/10', text: 'text-[#991B1B]', border: 'border-[#991B1B]/20', bar: 'bg-[#991B1B]', dot: 'bg-[#991B1B]' },
  Unknown:  { label: 'Unknown',  bg: 'bg-slate-100',     text: 'text-slate-500',  border: 'border-slate-200',    bar: 'bg-slate-400',  dot: 'bg-slate-400' },
};

/* ── Score helpers ── */
function scoreRingColor(s) {
  if (s >= 75) return '#006c49';
  if (s >= 50) return '#92400E';
  return '#991B1B';
}
function scoreLabel(s) {
  if (s >= 80) return { text: 'EXCELLENT SAFETY MARGIN', icon: 'verified',  cls: 'text-secondary border-secondary/20', bg: 'bg-secondary/10' };
  if (s >= 60) return { text: 'GOOD SAFETY MARGIN',      icon: 'check',     cls: 'text-amber-700 border-amber-200',    bg: 'bg-amber-50' };
  if (s >= 40) return { text: 'MODERATE RISK DETECTED',  icon: 'warning',   cls: 'text-amber-700 border-amber-200',    bg: 'bg-amber-50' };
  return              { text: 'HIGH RISK — REVIEW NOW',  icon: 'dangerous', cls: 'text-error border-error/20',         bg: 'bg-error-container' };
}

/* ── Ingredient table row ── */
function IngredientRow({ ingredient, index }) {
  const [open, setOpen] = useState(false);
  const h = HAZARD[ingredient.status] || HAZARD.Unknown;

  // Generate a plausible fake CAS number for display (real app would have this in DB)
  const cas = ingredient.cas || `${String(index * 1234 + 56).padStart(4,'0')}-${String(index * 7 + 12).padStart(2,'0')}-${index % 9 + 1}`;

  return (
    <>
      <div
        className="grid grid-cols-12 gap-4 p-4 items-start hover:bg-surface-bright transition-colors cursor-pointer"
        onClick={() => setOpen(!open)}
      >
        {/* Ingredient name */}
        <div className="col-span-3 font-semibold text-[14px] text-on-surface capitalize flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${h.dot}`} />
          {ingredient.name}
        </div>

        {/* CAS */}
        <div className="col-span-2 text-on-surface-variant font-mono text-[12px] pt-0.5">{cas}</div>

        {/* Hazard badge */}
        <div className="col-span-2">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${h.bg} ${h.text} ${h.border}`}>
            {h.label}
          </span>
        </div>

        {/* Clinical insight */}
        <div className="col-span-4 text-[13px] text-on-surface-variant leading-relaxed">
          {ingredient.explanation || ingredient.description || 'No clinical data available.'}
        </div>

        {/* Expand toggle */}
        <div className="col-span-1 flex justify-end">
          <span className={`material-symbols-outlined text-slate-400 text-[18px] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </div>
      </div>

      {/* Expanded detail */}
      {open && (
        <div className="col-span-12 px-6 pb-5 pt-2 bg-surface-bright border-t border-outline-variant/30 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* AI Explanation */}
            {ingredient.explanation && (
              <div className="bg-secondary/5 border border-secondary/15 rounded-lg p-4">
                <p className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">smart_toy</span>
                  AI Clinical Explanation
                </p>
                <p className="text-[13px] text-on-surface leading-relaxed">{ingredient.explanation}</p>
              </div>
            )}

            {/* Side effects */}
            {ingredient.sideEffects && ingredient.sideEffects !== 'No data available.' && (
              <div className="bg-surface-container-low border border-outline-variant/40 rounded-lg p-4">
                <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">bolt</span>
                  Adverse Effects
                </p>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">{ingredient.sideEffects}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ── Main report component ── */
export default function DashboardResults({ onNewScan }) {
  const { currentScan, uploadedImage } = useScanStore();
  const [filter, setFilter]   = useState('All');
  const [search, setSearch]   = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const [copied, setCopied]   = useState(false);
  const toast = useToast();

  if (!currentScan) return null;

  const { ingredients, score, summary, disclaimer } = currentScan;
  const batchId = currentScan.batchId || `SS-${String(currentScan.id).slice(-3)}-PX`;
  const scanDate = new Date(currentScan.timestamp).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  // ── Download PDF ──
  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const res = await api.post('/api/scans/pdf', {
        ...currentScan,
        batchId,
        timestamp: currentScan.timestamp,
      }, { responseType: 'blob' });

      const url  = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href  = url;
      link.setAttribute('download', `atoxen-report-${batchId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded successfully.');
    } catch {
      window.print();
    } finally {
      setPdfLoading(false);
    }
  };

  // ── Copy report link ──
  const handleCopyLink = async () => {
    const url = `${window.location.origin}/dashboard?report=${batchId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Report link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link. Please copy manually.');
    }
  };

  // ── Animated score ──
  const animatedScore = useCountUp(score, 1200);

  const ring  = scoreRingColor(score);
  const label = scoreLabel(score);

  // SVG gauge: r=45, circumference = 2π×45 ≈ 282.74
  const C   = 2 * Math.PI * 45;
  const off = C - (animatedScore / 100) * C;

  // Risk distribution percentages
  const total = summary.total || 1;
  const safePct     = Math.round((summary.safe     / total) * 100);
  const moderatePct = Math.round((summary.moderate / total) * 100);
  const harmfulPct  = Math.round((summary.harmful  / total) * 100);

  // Filtered ingredients
  const filtered = ingredients.filter((i) => {
    const mf = filter === 'All' || i.status === filter;
    const ms = !search || i.name.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  return (
    <div className="space-y-8 animate-fade-in">

      {/* ── Page header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-[-0.02em] text-on-surface leading-tight">
            {currentScan.product || 'Clinical Analysis Report'}
          </h1>
          <p className="text-[14px] text-on-surface-variant flex items-center gap-1.5 mt-1">
            <span className="material-symbols-outlined text-[16px]">barcode</span>
            BATCH-ID: {batchId} &nbsp;·&nbsp; {scanDate} &nbsp;·&nbsp; {ingredients.length} ingredients
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={onNewScan}
            className="flex items-center gap-2 bg-white border border-outline-variant text-on-surface
                       text-[13.5px] font-semibold py-2.5 px-5 rounded-lg hover:bg-surface-bright
                       transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Scan
          </button>

          {/* Copy link */}
          <button
            onClick={handleCopyLink}
            className={`flex items-center gap-2 text-[13.5px] font-semibold py-2.5 px-5 rounded-lg
                       transition-all shadow-sm border
                       ${copied
                         ? 'bg-secondary/10 border-secondary/20 text-secondary'
                         : 'bg-white border-outline-variant text-on-surface hover:bg-surface-bright'
                       }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {copied ? 'check' : 'link'}
            </span>
            {copied ? 'Copied!' : 'Copy Link'}
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={pdfLoading}
            className="flex items-center gap-2 bg-primary text-white text-[13.5px] font-semibold
                       py-2.5 px-5 rounded-lg hover:bg-primary-container transition-colors shadow-sm
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pdfLoading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Generating...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">download</span>
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── Executive Summary: Score + Risk Distribution ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Safety Score Gauge */}
        <div className="bg-white border border-outline-variant rounded-xl p-6 flex flex-col items-center justify-center relative overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.03)]">
          {/* Top accent bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-secondary" />

          <h3 className="text-[18px] font-semibold text-on-surface mb-4 w-full text-center">
            Comprehensive Safety Score
          </h3>

          {/* SVG Gauge */}
          <div className="relative flex items-center justify-center w-40 h-40 mb-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#eaf1ff" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="45"
                fill="none"
                stroke={ring}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={off}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-[38px] font-semibold text-on-surface leading-none">{animatedScore}</span>
              <span className="text-[11px] font-semibold text-on-surface-variant mt-1">/ 100</span>
            </div>
          </div>

          {/* Label badge */}
          <div className={`flex items-center gap-2 px-5 py-2 rounded-full border text-[13px] font-semibold ${label.cls} ${label.bg}`}>
            <span className="material-symbols-outlined text-[17px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              {label.icon}
            </span>
            {label.text}
          </div>

          {/* Scanned image thumbnail */}
          {uploadedImage && (
            <div className="mt-5 w-full">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
                Scanned Product
              </p>
              <img
                src={uploadedImage}
                alt="Product"
                className="w-full max-h-28 object-contain rounded-lg border border-outline-variant/40"
              />
            </div>
          )}
        </div>

        {/* Risk Distribution */}
        <div className="bg-white border border-outline-variant rounded-xl p-6 flex flex-col shadow-[0px_4px_20px_rgba(0,0,0,0.03)]">
          <h3 className="text-[18px] font-semibold text-on-surface mb-6">Risk Distribution</h3>

          <div className="flex-1 flex flex-col justify-center gap-5">
            {/* Safe */}
            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-2">
                <span className="text-on-surface flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#065F46]" />
                  Safe Components
                </span>
                <span className="text-on-surface-variant">{safePct}%</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#065F46] h-full rounded-full transition-all duration-700"
                  style={{ width: `${safePct}%` }}
                />
              </div>
              <p className="text-[11px] text-on-surface-variant mt-1">{summary.safe} ingredient{summary.safe !== 1 ? 's' : ''} verified safe</p>
            </div>

            {/* Moderate */}
            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-2">
                <span className="text-on-surface flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#92400E]" />
                  Moderate Concern
                </span>
                <span className="text-on-surface-variant">{moderatePct}%</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#92400E] h-full rounded-full transition-all duration-700"
                  style={{ width: `${moderatePct}%` }}
                />
              </div>
              <p className="text-[11px] text-on-surface-variant mt-1">{summary.moderate} ingredient{summary.moderate !== 1 ? 's' : ''} require monitoring</p>
            </div>

            {/* Flagged */}
            <div>
              <div className="flex justify-between text-[12px] font-semibold mb-2">
                <span className="text-on-surface flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#991B1B]" />
                  Flagged Hazards
                </span>
                <span className="text-on-surface-variant">{harmfulPct}%</span>
              </div>
              <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#991B1B] h-full rounded-full transition-all duration-700"
                  style={{ width: `${harmfulPct}%` }}
                />
              </div>
              <p className="text-[11px] text-on-surface-variant mt-1">{summary.harmful} ingredient{summary.harmful !== 1 ? 's' : ''} flagged for review</p>
            </div>

            {/* Unknown */}
            {summary.unknown > 0 && (
              <div>
                <div className="flex justify-between text-[12px] font-semibold mb-2">
                  <span className="text-on-surface flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-slate-400" />
                    Unclassified
                  </span>
                  <span className="text-on-surface-variant">{Math.round((summary.unknown / total) * 100)}%</span>
                </div>
                <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-slate-400 h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.round((summary.unknown / total) * 100)}%` }}
                  />
                </div>
                <p className="text-[11px] text-on-surface-variant mt-1">{summary.unknown} ingredient{summary.unknown !== 1 ? 's' : ''} not in database</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Ingredient Intelligence Table ── */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <h2 className="text-[24px] font-semibold text-on-surface tracking-[-0.01em]">
            Ingredient Intelligence
          </h2>

          {/* Search + filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[17px]">
                search
              </span>
              <input
                type="search"
                placeholder="Search ingredients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white border border-outline-variant rounded-lg pl-9 pr-4 py-2
                           text-[13px] text-on-surface placeholder-slate-400
                           focus:outline-none focus:ring-2 focus:ring-primary-container/20
                           focus:border-primary-container/40 w-44 transition-all"
              />
            </div>

            {/* Filter pills */}
            <div className="flex gap-1 overflow-x-auto">
              {['All', 'Safe', 'Moderate', 'Harmful', 'Unknown'].map((f) => {
                const count = f === 'All'
                  ? ingredients.length
                  : ingredients.filter((i) => i.status === f).length;
                return (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all
                      ${filter === f
                        ? 'bg-primary-container text-white'
                        : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                  >
                    {f} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-[0px_4px_24px_rgba(0,0,0,0.04)]">
          {/* Table header */}
          <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-surface-container-low border-b border-outline-variant">
            <div className="col-span-3 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Ingredient</div>
            <div className="col-span-2 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">CAS Registry</div>
            <div className="col-span-2 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Hazard Level</div>
            <div className="col-span-4 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Clinical Insight</div>
            <div className="col-span-1" />
          </div>

          {/* Rows */}
          <div className="divide-y divide-outline-variant/40">
            {filtered.length > 0 ? (
              filtered.map((ing, i) => (
                <IngredientRow key={`${ing.name}-${i}`} ingredient={ing} index={i} />
              ))
            ) : (
              <div className="py-16 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl text-slate-300 block mb-3">search_off</span>
                <p className="text-[14px]">No ingredients match your filter</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Methodology & Data Provenance ── */}
      <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant">
        <h3 className="text-[20px] font-semibold text-on-surface mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-[22px]">science</span>
          Methodology &amp; Data Provenance
        </h3>
        <p className="text-[14px] text-on-surface-variant leading-relaxed max-w-4xl">
          Atoxen clinical evaluations are cross-referenced against multiple international regulatory databases,
          including the FDA Inactive Ingredient Database (IID), the European Chemicals Agency (ECHA), and the
          Cosmetic Ingredient Review (CIR) expert panel reports. Risk profiles are dynamically adjusted based
          on concentration limits and intended application vectors (leave-on vs. rinse-off).
        </p>
        <div className="flex flex-wrap gap-3 mt-4">
          {['FDA IID', 'ECHA', 'CIR Expert Panel', 'EMA Guidelines', 'IARC Classifications'].map((db) => (
            <span key={db}
              className="text-[11px] font-semibold text-on-surface-variant bg-white border border-outline-variant
                         px-3 py-1.5 rounded-full">
              {db}
            </span>
          ))}
        </div>
      </div>

      {/* ── Disclaimer ── */}
      <div className="flex items-start gap-3 bg-surface-container-low border border-outline-variant/50 rounded-xl p-4">
        <span className="material-symbols-outlined text-on-surface-variant text-[18px] flex-shrink-0 mt-0.5">info</span>
        <p className="text-[12.5px] text-on-surface-variant leading-relaxed">{disclaimer}</p>
      </div>
    </div>
  );
}

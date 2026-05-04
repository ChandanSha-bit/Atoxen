import { useState } from 'react';
import useScanStore from '../../store/useScanStore';
import { ScanCardSkeleton } from '../ui/Skeleton';
import { useToast } from '../ui/Toast';

function scoreLabel(score) {
  if (score >= 75) return { text: 'Verified Safe',  cls: 'bg-secondary/10 text-secondary', dot: 'bg-secondary', icon: null };
  if (score >= 50) return { text: 'Moderate Risk',  cls: 'bg-amber-50 text-amber-700',      dot: 'bg-amber-500', icon: null };
  return              { text: 'Protocol Fail',  cls: 'bg-error text-white',             dot: null,           icon: 'warning' };
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
}

function ScanCard({ scan, onView, onDelete }) {
  const { text, cls, dot, icon } = scoreLabel(scan.score);
  const isFail = scan.score < 50;

  return (
    <div className={`bg-white rounded-xl border p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group
      ${isFail ? 'border-error/20' : 'border-outline-variant'}`}>

      {/* Top row */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden border flex-shrink-0
            ${isFail ? 'bg-error/5 border-error/10' : 'bg-slate-50 border-slate-100'}`}>
            {scan.imageUrl ? (
              <img src={scan.imageUrl} alt="Product" className="w-full h-full object-cover rounded" />
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant text-[24px]">inventory_2</span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-on-surface text-[15px] leading-tight group-hover:text-primary transition-colors truncate">
              {scan.product || `Scan #${String(scan.id).slice(-4)}`}
            </h3>
            <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${isFail ? 'text-error' : 'text-slate-400'}`}>
              {scan.summary?.total || 0} ingredients · {formatDate(scan.timestamp)}
            </p>
          </div>
        </div>
        <button
          onClick={() => onDelete(scan.id)}
          className="p-1 hover:bg-slate-50 rounded text-slate-300 hover:text-error transition-colors flex-shrink-0"
          aria-label="Delete scan"
        >
          <span className="material-symbols-outlined text-[18px]">delete_outline</span>
        </button>
      </div>

      {/* Score area */}
      {isFail ? (
        <div className="bg-error/5 p-3 rounded-lg border border-error/10 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-error/70 uppercase tracking-wider">Failure Score</p>
              <p className="text-[20px] font-black text-error leading-none mt-1">{100 - scan.score}%</p>
            </div>
            <span className="material-symbols-outlined text-error text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              report
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Safety Score</p>
            <p className={`text-[14px] font-black ${scan.score >= 75 ? 'text-secondary' : 'text-amber-700'}`}>
              {scan.score}/100
            </p>
          </div>
          <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Ingredients</p>
            <p className="text-[14px] font-black text-primary">{scan.summary?.total || 0}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto pt-3 border-t border-slate-100 flex justify-between items-center">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide ${cls}`}>
          {dot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
          {icon && <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>}
          {text}
        </span>
        <button
          onClick={() => onView(scan.id)}
          className="text-[11px] font-bold text-primary-container hover:underline flex items-center gap-1"
        >
          View Report
          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
        </button>
      </div>
    </div>
  );
}

/* ── Empty state ── */
function EmptyState({ onNewScan }) {
  return (
    <div className="bg-white border border-outline-variant rounded-xl py-20 text-center animate-fade-in">
      {/* Illustration */}
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="w-24 h-24 rounded-full bg-surface-container-low flex items-center justify-center">
          <span className="material-symbols-outlined text-[48px] text-outline-variant">
            document_scanner
          </span>
        </div>
        <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-secondary/10 border-2 border-white flex items-center justify-center">
          <span className="material-symbols-outlined text-secondary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            add
          </span>
        </div>
      </div>

      <h3 className="text-[18px] font-semibold text-primary mb-2">No scans yet</h3>
      <p className="text-[14px] text-on-surface-variant max-w-xs mx-auto mb-8 leading-relaxed">
        Upload a product image or scan a barcode to get your first clinical ingredient analysis.
      </p>

      <button
        onClick={onNewScan}
        className="inline-flex items-center gap-2 bg-primary text-white text-[13.5px] font-semibold
                   py-3 px-7 rounded-full hover:bg-primary-container transition-colors shadow-sm"
      >
        <span className="material-symbols-outlined text-[18px]">upload_file</span>
        Start Your First Scan
      </button>

      {/* Feature hints */}
      <div className="flex flex-wrap justify-center gap-3 mt-8 px-6">
        {[
          { icon: 'photo_camera',     label: 'Upload product image' },
          { icon: 'barcode',          label: 'Scan barcode' },
          { icon: 'science',          label: 'Get safety analysis' },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-2 text-[12px] text-on-surface-variant bg-surface-bright border border-outline-variant/40 px-3 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-[14px]">{icon}</span>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DiagnosticRegistry({ onViewScan, onNewScan, isLoading = false }) {
  const { history, removeFromHistory, loadFromHistory } = useScanStore();
  const toast = useToast();

  const handleView = (id) => {
    loadFromHistory(id);
    if (onViewScan) onViewScan();
  };

  const handleDelete = async (id) => {
    await removeFromHistory(id);
    toast.success('Scan removed from history.');
  };

  // Show skeletons while fetching from backend
  if (isLoading) {
    return (
      <section>
        <div className="flex justify-between items-end mb-6">
          <div className="space-y-2">
            <div className="h-7 w-48 bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <ScanCardSkeleton key={i} />)}
        </div>
      </section>
    );
  }

  // Empty state
  if (history.length === 0) {
    return <EmptyState onNewScan={onNewScan} />;
  }

  return (
    <section>
      {/* Section header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-semibold text-on-surface tracking-[-0.01em] mb-1">
            Diagnostic Registry
          </h2>
          <p className="text-[14px] text-on-surface-variant font-medium">
            {history.length} scan{history.length !== 1 ? 's' : ''} in archive
          </p>
        </div>
      </div>

      {/* Cards grid — responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {history.map((scan) => (
          <ScanCard
            key={scan.id}
            scan={scan}
            onView={handleView}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * Reusable skeleton loading components
 */

export function SkeletonBox({ className = '' }) {
  return (
    <div className={`bg-slate-100 rounded-lg animate-pulse ${className}`} />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 bg-slate-100 rounded animate-pulse"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

/* Scan card skeleton */
export function ScanCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-outline-variant p-6 shadow-sm">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-14 h-14 rounded-lg bg-slate-100 animate-pulse flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
          <div className="h-3 bg-slate-100 rounded animate-pulse w-1/2" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
      </div>
      <div className="pt-4 border-t border-slate-100 flex justify-between">
        <div className="h-6 w-24 bg-slate-100 rounded-full animate-pulse" />
        <div className="h-4 w-20 bg-slate-100 rounded animate-pulse" />
      </div>
    </div>
  );
}

/* Ingredient row skeleton */
export function IngredientRowSkeleton({ count = 5 }) {
  return (
    <div className="divide-y divide-outline-variant/40">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="grid grid-cols-12 gap-4 p-4 items-center">
          <div className="col-span-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-slate-200 animate-pulse" />
            <div className="h-3 bg-slate-100 rounded animate-pulse flex-1" />
          </div>
          <div className="col-span-2 h-3 bg-slate-100 rounded animate-pulse" />
          <div className="col-span-2 h-6 w-16 bg-slate-100 rounded-full animate-pulse" />
          <div className="col-span-4 space-y-1.5">
            <div className="h-3 bg-slate-100 rounded animate-pulse" />
            <div className="h-3 bg-slate-100 rounded animate-pulse w-4/5" />
          </div>
          <div className="col-span-1 flex justify-end">
            <div className="w-4 h-4 bg-slate-100 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* Encyclopedia grid skeleton */
export function EncyclopediaSkeleton({ count = 9 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white border border-outline-variant rounded-xl p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="h-4 bg-slate-100 rounded animate-pulse w-2/3" />
            <div className="h-5 w-14 bg-slate-100 rounded-full animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3 bg-slate-100 rounded animate-pulse" />
            <div className="h-3 bg-slate-100 rounded animate-pulse w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';

const SAFETY_FILTERS = ['All', 'Safe', 'Moderate', 'Harmful'];

const BADGE = {
  Safe:     'bg-secondary/10 text-secondary border-secondary/20',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  Harmful:  'bg-error-container text-error border-error/20',
};

function IngredientDetail({ ingredient, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl border border-outline-variant shadow-2xl w-full max-w-lg p-7 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-[20px] text-slate-400">close</span>
        </button>

        <div className="flex items-start gap-4 mb-5">
          <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-primary-container text-[24px]">science</span>
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-primary capitalize">{ingredient.name}</h2>
            {ingredient.cas && (
              <p className="text-[12px] text-on-surface-variant font-mono mt-0.5">CAS: {ingredient.cas}</p>
            )}
          </div>
          <span className={`ml-auto inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold border flex-shrink-0 ${BADGE[ingredient.safety] || BADGE.Safe}`}>
            {ingredient.safety}
          </span>
        </div>

        <div className="space-y-4">
          {ingredient.description && (
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description</p>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">{ingredient.description}</p>
            </div>
          )}
          {ingredient.sideEffects && ingredient.sideEffects !== 'None known.' && (
            <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/40">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">bolt</span>
                Possible Side Effects
              </p>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">{ingredient.sideEffects}</p>
            </div>
          )}
          {ingredient.aliases?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Also known as</p>
              <div className="flex flex-wrap gap-2">
                {ingredient.aliases.map(a => (
                  <span key={a} className="text-[12px] bg-surface-container text-on-surface-variant px-2.5 py-1 rounded-full border border-outline-variant/40">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Encyclopedia() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [filter, setFilter]           = useState('All');
  const [selected, setSelected]       = useState(null);
  const [total, setTotal]             = useState(0);

  const fetchIngredients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 100 });
      if (search.trim()) params.set('search', search.trim());
      if (filter !== 'All') params.set('safety', filter);

      const res = await api.get(`/api/ingredients?${params}`);
      if (res.data.success) {
        setIngredients(res.data.ingredients);
        setTotal(res.data.total);
      }
    } catch {
      // Fallback — show empty state
      setIngredients([]);
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(fetchIngredients, 300);
    return () => clearTimeout(t);
  }, [fetchIngredients]);

  const counts = {
    All:      ingredients.length,
    Safe:     ingredients.filter(i => i.safety === 'Safe').length,
    Moderate: ingredients.filter(i => i.safety === 'Moderate').length,
    Harmful:  ingredients.filter(i => i.safety === 'Harmful').length,
  };

  return (
    <>
      {selected && <IngredientDetail ingredient={selected} onClose={() => setSelected(null)} />}

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[28px] font-semibold text-on-surface tracking-[-0.01em]">
              Ingredient Encyclopedia
            </h2>
            <p className="text-[14px] text-on-surface-variant mt-0.5">
              {total} ingredients in the safety database
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
            <input
              type="search"
              placeholder="Search ingredients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-white border border-outline-variant rounded-lg pl-9 pr-4 py-2.5
                         text-[13.5px] text-on-surface placeholder-slate-400
                         focus:outline-none focus:ring-2 focus:ring-primary-container/20
                         focus:border-primary-container/40 w-full sm:w-56 transition-all"
            />
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {SAFETY_FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-all
                ${filter === f
                  ? 'bg-primary-container text-white shadow-sm'
                  : 'bg-white border border-outline-variant text-on-surface-variant hover:bg-surface-bright'
                }`}
            >
              {f} <span className="opacity-70">({counts[f] ?? 0})</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="bg-white border border-outline-variant rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-slate-100 rounded w-2/3 mb-3" />
                <div className="h-3 bg-slate-100 rounded w-full mb-2" />
                <div className="h-3 bg-slate-100 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : ingredients.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-xl py-20 text-center">
            <span className="material-symbols-outlined text-5xl text-slate-300 block mb-3">search_off</span>
            <p className="text-[16px] font-semibold text-on-surface mb-1">No ingredients found</p>
            <p className="text-[13px] text-on-surface-variant">Try a different search term or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ingredients.map(ingredient => (
              <button
                key={ingredient.name}
                onClick={() => setSelected(ingredient)}
                className="bg-white border border-outline-variant rounded-xl p-5 text-left
                           hover:shadow-md hover:border-primary-container/30 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <p className="text-[14px] font-semibold text-on-surface capitalize group-hover:text-primary transition-colors">
                    {ingredient.name}
                  </p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border flex-shrink-0 ${BADGE[ingredient.safety] || BADGE.Safe}`}>
                    {ingredient.safety}
                  </span>
                </div>
                <p className="text-[12.5px] text-on-surface-variant leading-relaxed line-clamp-2">
                  {ingredient.description || 'No description available.'}
                </p>
                {ingredient.cas && (
                  <p className="text-[11px] text-slate-400 font-mono mt-2">CAS: {ingredient.cas}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

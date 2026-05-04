import { useCallback, useState } from 'react';
import api from '../../utils/api';
import useScanStore from '../../store/useScanStore';

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED  = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp'];

/* ─────────────────────────────────────────
   Image Upload Tab
───────────────────────────────────────── */
function ImageTab({ onScanComplete }) {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview]   = useState(null);
  const [file, setFile]         = useState(null);

  const { isLoading, error, setLoading, setError, setScanResult, setUploadedImage, clearCurrentScan } =
    useScanStore();

  const validate = (f) => {
    if (!ALLOWED.includes(f.type)) return 'Invalid file type. Use JPEG, PNG, or WEBP.';
    if (f.size > MAX_SIZE)         return 'File exceeds 10 MB limit.';
    return null;
  };

  const handleFile = useCallback((f) => {
    const err = validate(f);
    if (err) { setError(err); return; }
    setError(null);
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => { setPreview(e.target.result); setUploadedImage(e.target.result); };
    reader.readAsDataURL(f);
  }, [setError, setUploadedImage]);

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true); setError(null); clearCurrentScan();
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/analyze', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      });
      if (res.data.success) {
        setScanResult(res.data);
        if (onScanComplete) onScanComplete();
      } else {
        setError(res.data.error || 'Analysis failed.');
        setLoading(false);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        (err.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : 'Cannot connect to server. Ensure backend is running on port 5000.')
      );
      setLoading(false);
    }
  };

  const reset = () => { setPreview(null); setFile(null); setError(null); };

  return (
    <div className="p-8">
      {!preview ? (
        /* Drop zone */
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => document.getElementById('dash-file-input').click()}
          role="button" tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && document.getElementById('dash-file-input').click()}
          className={`relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center
                      text-center cursor-pointer transition-all duration-200 min-h-[280px] group
                      ${dragOver
                        ? 'border-primary-container/60 bg-surface-container-low scale-[1.005]'
                        : 'border-slate-200 bg-slate-50/30 hover:border-primary-container/40'
                      }`}
          style={{ backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        >
          <input id="dash-file-input" type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/bmp"
            onChange={(e) => { if (e.target.files[0]) handleFile(e.target.files[0]); }}
            className="hidden" />

          <div className={`w-16 h-16 rounded-2xl bg-white border border-slate-100 flex items-center justify-center mb-5
                          shadow-[0px_8px_16px_rgba(0,0,0,0.04)] transition-transform duration-200
                          ${dragOver ? 'scale-110' : 'group-hover:scale-105'}`}>
            <span className="material-symbols-outlined text-[32px] text-primary-container">
              {dragOver ? 'file_download' : 'upload_file'}
            </span>
          </div>

          <h3 className="text-[19px] font-semibold text-on-surface mb-2 tracking-tight">
            {dragOver ? 'Release to upload' : 'Drop clinical imagery for analysis'}
          </h3>
          <p className="text-[14px] text-on-surface-variant max-w-sm mb-7 leading-relaxed opacity-80">
            Supports JPG, PNG, WEBP · Max 10 MB
          </p>

          <div className="flex gap-3">
            <span className="bg-primary-container text-white text-[13.5px] font-bold py-2.5 px-7 rounded-lg shadow-md">
              Browse Files
            </span>
          </div>
        </div>
      ) : (
        /* Preview */
        <div className="space-y-5">
          <div className="flex items-start gap-5 p-5 bg-slate-50 rounded-xl border border-slate-200">
            <div className="relative flex-shrink-0">
              <img src={preview} alt="Preview" className="w-28 h-28 object-cover rounded-lg border border-slate-200" />
              <button onClick={reset}
                className="absolute -top-2 -right-2 w-6 h-6 bg-error rounded-full flex items-center justify-center text-white hover:bg-error/80 transition-colors">
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
            </div>
            <div className="flex-1 pt-1">
              <p className="text-[14px] font-semibold text-on-surface truncate">{file?.name}</p>
              <p className="text-[12px] text-on-surface-variant mt-1">
                {file ? (file.size / 1024 / 1024).toFixed(2) : 0} MB
              </p>
              <div className="flex items-center gap-2 mt-3">
                <div className="w-2 h-2 rounded-full bg-secondary" />
                <span className="text-[12px] font-semibold text-secondary">Ready for analysis</span>
              </div>
            </div>
          </div>

          {error && <ErrorBox message={error} />}

          <AnalyzeButton loading={isLoading} onClick={handleAnalyze} />
        </div>
      )}

      {error && !preview && <div className="mt-4"><ErrorBox message={error} /></div>}
    </div>
  );
}

/* ─────────────────────────────────────────
   Barcode Tab
───────────────────────────────────────── */
function BarcodeTab({ onScanComplete }) {
  const [barcode, setBarcode]     = useState('');
  const [searching, setSearching] = useState(false);
  const [product, setProduct]     = useState(null);
  const [notFound, setNotFound]   = useState(false);

  const { isLoading, error, setLoading, setError, setScanResult, clearCurrentScan } = useScanStore();

  const handleSearch = async () => {
    const code = barcode.trim();
    if (!code) { setError('Please enter a barcode or product name.'); return; }

    setSearching(true); setError(null); setProduct(null); setNotFound(false);
    try {
      const res = await api.get(`/products/${encodeURIComponent(code)}`);
      if (res.data.success) {
        setProduct(res.data.product);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setError('Cannot connect to server. Ensure backend is running on port 5000.');
      }
    } finally {
      setSearching(false);
    }
  };

  const handleAnalyzeProduct = async () => {
    if (!product) return;
    setLoading(true); setError(null); clearCurrentScan();

    try {
      // Call dedicated barcode endpoint — no image/OCR needed
      const res = await api.post('/analyze-barcode', {
        productName: product.name,
      }, { timeout: 60000 });

      if (res.data.success) {
        setScanResult({
          ...res.data,
          product: product.name,
          productInfo: { brand: product.brand, category: product.category },
        });
        if (onScanComplete) onScanComplete();
      } else {
        setError(res.data.error || 'Analysis failed.');
        setLoading(false);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
      setLoading(false);
    }
  };

  const reset = () => { setBarcode(''); setProduct(null); setNotFound(false); setError(null); };

  return (
    <div className="p-8 space-y-6">
      {/* Search input */}
      <div>
        <label className="block text-[12px] font-bold text-slate-500 uppercase tracking-wider mb-2">
          Barcode Number or Product Name
        </label>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
              barcode
            </span>
            <input
              type="text"
              value={barcode}
              onChange={(e) => { setBarcode(e.target.value); setProduct(null); setNotFound(false); }}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="e.g. 8901058851336 or Maggi Noodles"
              className="w-full pl-10 pr-4 py-3 border border-outline-variant rounded-lg
                         bg-white text-on-surface text-[14px] placeholder-slate-400
                         focus:outline-none focus:ring-2 focus:ring-primary-container/20
                         focus:border-primary-container/40 transition-all"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={searching || !barcode.trim()}
            className="flex items-center gap-2 bg-primary-container text-white text-[13.5px] font-bold
                       px-6 py-3 rounded-lg hover:opacity-90 transition-all shadow-sm
                       disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            {searching ? (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
            ) : (
              <span className="material-symbols-outlined text-[18px]">search</span>
            )}
            Search
          </button>
        </div>
        <p className="text-[11.5px] text-slate-400 mt-2">
          Supports Indian product barcodes (EAN-13) and product names
        </p>
      </div>

      {/* Error */}
      {error && <ErrorBox message={error} />}

      {/* Not found */}
      {notFound && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <span className="material-symbols-outlined text-amber-600 text-[20px] flex-shrink-0 mt-0.5">search_off</span>
          <div>
            <p className="text-[13.5px] font-semibold text-amber-800">Product not found in database</p>
            <p className="text-[12.5px] text-amber-700 mt-0.5">
              Try uploading a product image instead — our OCR will extract the ingredients directly.
            </p>
          </div>
        </div>
      )}

      {/* Product found */}
      {product && (
        <div className="space-y-4 animate-fade-in">
          {/* Product card */}
          <div className="border border-secondary/20 rounded-xl p-5 bg-secondary/5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-secondary text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {product.category === 'food' ? 'restaurant' : product.category === 'cosmetic' ? 'face' : 'soap'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[15px] font-semibold text-primary">{product.name}</p>
                  <span className="text-[11px] bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-semibold capitalize">
                    {product.category}
                  </span>
                </div>
                {product.brand && (
                  <p className="text-[12.5px] text-on-surface-variant mt-0.5">by {product.brand}</p>
                )}
                {product.barcode && (
                  <p className="text-[11px] text-slate-400 font-mono mt-1">Barcode: {product.barcode}</p>
                )}
              </div>
              <button onClick={reset}
                className="w-7 h-7 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors flex-shrink-0">
                <span className="material-symbols-outlined text-slate-400 text-[16px]">close</span>
              </button>
            </div>

            {/* Ingredient preview */}
            {product.ingredients?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-secondary/15">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {product.ingredients.length} Ingredients Found
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.ingredients.slice(0, 8).map(ing => (
                    <span key={ing} className="text-[11px] bg-white border border-slate-200 text-on-surface-variant px-2 py-0.5 rounded-full capitalize">
                      {ing}
                    </span>
                  ))}
                  {product.ingredients.length > 8 && (
                    <span className="text-[11px] text-slate-400 px-2 py-0.5">
                      +{product.ingredients.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <AnalyzeButton loading={isLoading} onClick={handleAnalyzeProduct} label="Analyze This Product" />
        </div>
      )}

      {/* Popular Indian products hint */}
      {!product && !notFound && !error && (
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
            Popular Indian Products in Database
          </p>
          <div className="flex flex-wrap gap-2">
            {['Maggi Noodles', 'Parle-G', 'Amul Butter', 'Dabur Honey', 'Himalaya Face Wash', 'Colgate Strong Teeth'].map(name => (
              <button
                key={name}
                onClick={() => { setBarcode(name); setProduct(null); setNotFound(false); }}
                className="text-[12px] bg-white border border-outline-variant text-on-surface-variant
                           px-3 py-1.5 rounded-full hover:border-primary-container/40 hover:text-primary
                           transition-colors"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   Shared sub-components
───────────────────────────────────────── */
function ErrorBox({ message }) {
  return (
    <div className="flex items-start gap-3 bg-error-container border border-error/20 rounded-lg p-4">
      <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0 mt-0.5">error</span>
      <p className="text-[13px] text-on-error-container">{message}</p>
    </div>
  );
}

function AnalyzeButton({ loading, onClick, label = 'Run Diagnostic Analysis' }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="w-full bg-primary-container text-white text-[14px] font-bold py-3.5 rounded-lg
                 hover:opacity-90 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed
                 flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          Analyzing Ingredients...
        </>
      ) : (
        <>
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
          {label}
        </>
      )}
    </button>
  );
}

/* ─────────────────────────────────────────
   Main UploadCenter with tabs
───────────────────────────────────────── */
const TABS = [
  { id: 'image',   label: 'Upload Image', icon: 'upload_file' },
  { id: 'barcode', label: 'Scan Barcode', icon: 'barcode'     },
];

export default function UploadCenter({ onScanComplete }) {
  const [activeTab, setActiveTab] = useState('image');

  return (
    <section className="bg-white rounded-xl border border-outline-variant shadow-[0px_4px_24px_rgba(0,0,0,0.04)] overflow-hidden">

      {/* Card header */}
      <div className="px-8 pt-6 pb-0 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[20px] font-semibold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary-container text-[22px]">biotech</span>
            Clinical Upload Center
          </h2>
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500">
            <span className="material-symbols-outlined text-[15px]">verified_user</span>
            AES-256 Encrypted
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1">
          {TABS.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-semibold border-b-2 transition-all duration-150
                ${activeTab === id
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent text-slate-400 hover:text-on-surface hover:border-slate-200'
                }`}
            >
              <span className="material-symbols-outlined text-[18px]">{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      {activeTab === 'image'
        ? <ImageTab   onScanComplete={onScanComplete} />
        : <BarcodeTab onScanComplete={onScanComplete} />
      }
    </section>
  );
}

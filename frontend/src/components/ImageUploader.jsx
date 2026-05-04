import { useCallback, useState } from 'react';
import api from '../utils/api';
import useScanStore from '../store/useScanStore';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp'];

export default function ImageUploader() {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const { isLoading, error, setLoading, setError, setScanResult, setUploadedImage, clearCurrentScan } =
    useScanStore();

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) return 'Invalid file type. Please upload JPEG, PNG, or WEBP.';
    if (file.size > MAX_FILE_SIZE) return 'File exceeds 10MB limit.';
    return null;
  };

  const handleFile = useCallback((file) => {
    const err = validateFile(file);
    if (err) { setError(err); return; }
    setError(null);
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => { setPreview(e.target.result); setUploadedImage(e.target.result); };
    reader.readAsDataURL(file);
  }, [setError, setUploadedImage]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    clearCurrentScan();
    const formData = new FormData();
    formData.append('image', selectedFile);
    try {
      const response = await api.post('/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      });
      if (response.data.success) {
        setScanResult(response.data);
      } else {
        setError(response.data.error || 'Analysis failed. Please try again.');
        setLoading(false);
      }
    } catch (err) {
      const message =
        err.response?.data?.error ||
        (err.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : 'Failed to connect to the server. Make sure the backend is running on port 5000.');
      setError(message);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPreview(null);
    setSelectedFile(null);
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Upload zone */}
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => document.getElementById('file-input').click()}
          role="button"
          tabIndex={0}
          aria-label="Upload product image"
          onKeyDown={(e) => e.key === 'Enter' && document.getElementById('file-input').click()}
          className={`relative border-2 border-dashed rounded-xl p-16 text-center cursor-pointer transition-all duration-200
            ${dragOver
              ? 'border-primary bg-surface-container-low scale-[1.01]'
              : 'border-outline-variant bg-surface-bright hover:border-primary/50 hover:bg-surface-container-low'
            }`}
        >
          <input
            id="file-input"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/bmp"
            onChange={(e) => { if (e.target.files[0]) handleFile(e.target.files[0]); }}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-4">
            <div className={`w-16 h-16 rounded-xl flex items-center justify-center transition-all duration-200
              ${dragOver ? 'bg-primary/10' : 'bg-surface-container'}`}>
              <span className="material-symbols-outlined text-primary text-4xl">
                {dragOver ? 'file_download' : 'upload_file'}
              </span>
            </div>
            <div>
              <p className="text-h3 text-primary mb-1">
                {dragOver ? 'Drop image here' : 'Upload Product Image'}
              </p>
              <p className="text-body-sm text-on-surface-variant">
                Drag & drop or{' '}
                <span className="text-secondary font-medium">click to browse</span>
              </p>
              <p className="text-label-sm text-on-surface-variant/60 mt-2">
                JPEG · PNG · WEBP · BMP &nbsp;·&nbsp; Max 10MB
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Preview */
        <div className="border border-outline-variant rounded-xl p-4 bg-white flex items-start gap-4 animate-fade-in">
          <div className="relative flex-shrink-0">
            <img
              src={preview}
              alt="Product preview"
              className="w-28 h-28 object-cover rounded-lg border border-outline-variant"
            />
            <button
              onClick={handleReset}
              className="absolute -top-2 -right-2 w-6 h-6 bg-error hover:bg-error/80 rounded-full flex items-center justify-center text-white transition-colors"
              aria-label="Remove image"
            >
              <span className="material-symbols-outlined text-[14px]">close</span>
            </button>
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <p className="text-label-md text-primary truncate">{selectedFile?.name}</p>
            <p className="text-body-sm text-on-surface-variant mt-0.5">
              {selectedFile ? (selectedFile.size / 1024 / 1024).toFixed(2) : 0} MB
            </p>
            <div className="flex items-center gap-2 mt-3">
              <div className="w-2 h-2 bg-secondary rounded-full" />
              <span className="text-label-sm text-secondary">Ready for analysis</span>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 bg-error-container border border-error/20 rounded-xl p-4 animate-fade-in" role="alert">
          <span className="material-symbols-outlined text-error text-[20px] flex-shrink-0 mt-0.5">error</span>
          <p className="text-body-sm text-on-error-container">{error}</p>
        </div>
      )}

      {/* Analyze button */}
      <button
        onClick={handleAnalyze}
        disabled={!selectedFile || isLoading}
        className="w-full bg-primary text-white text-label-md py-4 px-8 rounded-full hover:bg-primary/90 transition-colors shadow-md disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-sm"
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Analyzing Ingredients...
          </>
        ) : (
          <>
            <span className="material-symbols-outlined text-[20px]">biotech</span>
            Run Diagnostic Analysis
          </>
        )}
      </button>

      {/* Disclaimer */}
      <p className="text-label-sm text-on-surface-variant/60 text-center leading-relaxed">
        This application provides AI-based analysis for informational purposes only.
        Always consult a healthcare professional for medical advice.
      </p>
    </div>
  );
}

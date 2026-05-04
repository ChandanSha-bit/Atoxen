import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

const useScanStore = create(
  persist(
    (set, get) => ({
      // ── Auth state ──
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,

      // ── Current scan state ──
      currentScan: null,
      isLoading: false,
      error: null,
      uploadedImage: null,

      // ── History (localStorage + backend merged) ──
      history: [],
      historyFetched: false,   // track if we've loaded from backend

      // ── Auth actions ──
      setUser: (user, token, refreshToken = null) =>
        set({ user, token, refreshToken, isAuthenticated: true }),
      clearAuth: () => set({
        user: null, token: null, refreshToken: null, isAuthenticated: false,
        history: [], historyFetched: false,
      }),

      // ── Fetch history from backend and merge with localStorage ──
      fetchHistory: async () => {
        if (get().historyFetched) return;
        try {
          const res = await api.get('/api/scans');
          if (res.data.success) {
            const backendScans = res.data.scans.map(s => ({
              id:          s._id || s.id,
              timestamp:   s.createdAt || s.timestamp,
              imageUrl:    s.imageUrl || null,
              score:       s.score,
              summary:     s.summary,
              product:     s.product,
              batchId:     s.batchId,
              ingredients: s.ingredients || [],
              disclaimer:  s.disclaimer || '',
              fromBackend: true,
            }));

            // Deduplicate: keep backend version if same batchId exists in local
            const backendBatchIds = new Set(backendScans.map(s => s.batchId).filter(Boolean));
            const localOnly = get().history.filter(h =>
              !h.fromBackend && !backendBatchIds.has(h.batchId)
            );
            const merged = [...backendScans, ...localOnly].slice(0, 20);
            set({ history: merged, historyFetched: true });
          }
        } catch {
          set({ historyFetched: true });
        }
      },

      // ── Scan actions ──
      setLoading: (isLoading) => set({ isLoading }),
      setError:   (error)     => set({ error }),
      setUploadedImage: (imageUrl) => set({ uploadedImage: imageUrl }),

      setScanResult: (result) => {
        const scanEntry = {
          id:        result.batchId || Date.now(),
          timestamp: new Date().toISOString(),
          imageUrl:  get().uploadedImage,
          ...result,
        };
        set((state) => {
          // Remove any existing entry with the same batchId to avoid duplicates
          const filtered = state.history.filter(
            h => h.batchId !== scanEntry.batchId && h.id !== scanEntry.id
          );
          return {
            currentScan: scanEntry,
            history: [scanEntry, ...filtered].slice(0, 20),
            isLoading: false,
            error: null,
          };
        });
      },

      loadFromHistory: (scanId) => {
        const scan = get().history.find(
          (s) => s.id === scanId || s.id === String(scanId)
        );
        if (scan) set({ currentScan: scan, uploadedImage: scan.imageUrl });
      },

      clearCurrentScan: () =>
        set({ currentScan: null, uploadedImage: null, error: null }),
      clearHistory: () => set({ history: [], historyFetched: false }),

      removeFromHistory: async (scanId) => {
        // Only call DELETE API if it looks like a MongoDB ObjectId (24 hex chars)
        const isMongoId = /^[a-f\d]{24}$/i.test(String(scanId));
        if (isMongoId) {
          try {
            await api.delete(`/api/scans/${scanId}`);
          } catch {
            // Ignore — remove from local store regardless
          }
        }
        set((state) => ({
          history: state.history.filter(
            (s) => s.id !== scanId && s.id !== String(scanId)
          ),
        }));
      },
    }),
    {
      name: 'atoxen-storage',
      partialize: (state) => ({
        user:            state.user,
        token:           state.token,
        refreshToken:    state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        history:         state.history,
      }),
    }
  )
);

export default useScanStore;

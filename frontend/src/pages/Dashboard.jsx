import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import DashboardHeader  from '../components/dashboard/DashboardHeader';
import UploadCenter     from '../components/dashboard/UploadCenter';
import DiagnosticRegistry from '../components/dashboard/DiagnosticRegistry';
import DashboardResults from '../components/dashboard/DashboardResults';
import DashboardLoading from '../components/dashboard/DashboardLoading';
import Encyclopedia     from '../components/dashboard/Encyclopedia';
import Settings         from '../components/dashboard/Settings';
import useScanStore     from '../store/useScanStore';
/* ── Mobile top bar ── */
function MobileTopBar({ activeTab, onTabChange, onExit }) {
  const NAV = [
    { id: 'dashboard',   icon: 'dashboard'   },
    { id: 'history',     icon: 'history'     },
    { id: 'analysis',    icon: 'security'    },
    { id: 'encyclopedia',icon: 'menu_book'   },
    { id: 'settings',    icon: 'settings'    },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100
                    px-2 h-16 flex items-center justify-around shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      {NAV.map(({ id, icon }) => (
        <button
          key={id}
          onClick={() => onTabChange(id)}
          className={`flex flex-col items-center justify-center gap-0.5 w-12 h-12 rounded-xl transition-all
            ${activeTab === id
              ? 'bg-primary-container/10 text-primary-container'
              : 'text-slate-400 hover:text-on-surface'
            }`}
        >
          <span className="material-symbols-outlined text-[22px]"
                style={{ fontVariationSettings: activeTab === id ? "'FILL' 1" : "'FILL' 0" }}>
            {icon}
          </span>
        </button>
      ))}
      <button
        onClick={onExit}
        className="flex flex-col items-center justify-center gap-0.5 w-12 h-12 rounded-xl text-slate-400 hover:text-error transition-colors"
      >
        <span className="material-symbols-outlined text-[22px]">logout</span>
      </button>
    </div>
  );
}

/* ── Main Dashboard ── */
export default function Dashboard({ onExit }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { isLoading, currentScan, clearCurrentScan, isAuthenticated, fetchHistory } = useScanStore();
  const navigate = useNavigate();

  // Fetch backend history on mount if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated, fetchHistory]);

  const handleNewScan        = () => { clearCurrentScan(); setActiveTab('dashboard'); };
  const handleScanComplete   = () => setActiveTab('analysis');
  const handleViewFromHistory = () => setActiveTab('analysis');

  const titles = {
    dashboard:    { title: 'Dashboard',               sub: 'Upload imagery for real-time clinical safety analysis.' },
    history:      { title: 'Scan History',             sub: 'Review your previous diagnostic reports.' },
    analysis:     { title: 'Clinical Analysis Report', sub: 'AI-powered ingredient safety analysis complete.' },
    reports:      { title: 'Reports',                  sub: 'View and export your diagnostic reports.' },
    encyclopedia: { title: 'Encyclopedia',             sub: 'Browse the ingredient safety database.' },
    settings:     { title: 'Settings',                 sub: 'Configure your diagnostic preferences.' },
  };

  const currentTitle = isLoading
    ? { title: 'Analyzing...', sub: 'Our clinical-grade analysis system is processing your product imagery.' }
    : activeTab === 'analysis' && currentScan
      ? { title: currentScan.product || 'Analysis Report', sub: `Diagnostic report for ${currentScan.product || 'selected product'}.` }
      : titles[activeTab] || titles.dashboard;

  return (
    <div className="min-h-screen flex bg-surface-bright antialiased">
      {/* Sidebar — desktop only */}
      <DashboardSidebar
        activeTab={isLoading ? 'dashboard' : currentScan ? 'analysis' : activeTab}
        onTabChange={(t) => { clearCurrentScan(); setActiveTab(t); }}
        onNewScan={handleNewScan}
        onExit={onExit}
      />

      {/* Mobile bottom nav */}
      <MobileTopBar
        activeTab={isLoading ? 'dashboard' : currentScan ? 'analysis' : activeTab}
        onTabChange={(t) => { clearCurrentScan(); setActiveTab(t); }}
        onExit={onExit}
      />

      {/* Main canvas */}
      <main className="flex-1 lg:ml-64 min-h-screen flex flex-col">
        {/* Scrollable content area — extra bottom padding on mobile for bottom nav */}
        <div className="flex-1 p-4 sm:p-6 lg:p-10 lg:pt-8 pb-24 lg:pb-10 flex flex-col gap-6 lg:gap-8">
          <DashboardHeader
            title={currentTitle.title}
            subtitle={currentTitle.sub}
            onTabChange={(t) => { clearCurrentScan(); setActiveTab(t); }}
          />

          {isLoading ? (
            <DashboardLoading />
          ) : currentScan ? (
            <DashboardResults onNewScan={handleNewScan} />
          ) : activeTab === 'dashboard' ? (
            <>
              <UploadCenter onScanComplete={handleScanComplete} />
              <DiagnosticRegistry onViewScan={handleViewFromHistory} onNewScan={handleNewScan} />
            </>
          ) : activeTab === 'history' || activeTab === 'reports' ? (
            <DiagnosticRegistry onViewScan={handleViewFromHistory} onNewScan={handleNewScan} />
          ) : activeTab === 'encyclopedia' ? (
            <Encyclopedia />
          ) : activeTab === 'settings' ? (
            <Settings />
          ) : null}
        </div>
      </main>
    </div>
  );
}

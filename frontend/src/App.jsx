import { Routes, Route, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import TrustedBy from './components/TrustedBy';
import WorkflowSection from './components/WorkflowSection';
import MethodologySection from './components/MethodologySection';
import Footer from './components/Footer';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AuthCallback from './pages/AuthCallback';
import ProtectedRoute from './components/ProtectedRoute';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import SecurityOverview from './pages/SecurityOverview';
import Technology from './pages/Technology';
import HIPAACompliance from './pages/HIPAACompliance';
import useScanStore from './store/useScanStore';

/* ── Landing page content ── */
function HomePage({ onStartScan }) {
  return (
    <>
      <HeroSection onStartScan={onStartScan} />
      <TrustedBy />
      <WorkflowSection />
      <MethodologySection />

      {/* CTA Banner */}
      <section className="bg-primary py-16 lg:py-20 px-6 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-[22px] lg:text-[28px] font-semibold text-white mb-3 tracking-tight leading-tight">
            Ready for Clinical-Grade Analysis?
          </h2>
          <p className="text-[14px] lg:text-[15px] text-primary-fixed-dim/80 mb-8 leading-relaxed max-w-md mx-auto">
            Join thousands of healthcare professionals and consumers
            who trust Atoxen for absolute clarity.
          </p>
          <button
            onClick={onStartScan}
            className="group relative inline-flex items-center gap-2.5 text-white text-[14.5px] font-bold
                       py-4 px-10 rounded-full overflow-hidden hover:-translate-y-0.5 transition-all duration-200
                       shadow-[0_8px_32px_rgba(26,111,212,0.2)]"
            style={{ background: 'linear-gradient(135deg, #1a6fd4 0%, #006c49 100%)' }}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                             -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <span className="material-symbols-outlined text-white text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              document_scanner
            </span>
            Get Started
          </button>
        </div>
      </section>
    </>
  );
}

/* ── Shared public layout (header + footer) ── */
function PublicLayout({ children, onStartScan }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-container-lowest">
      <Header onStartScan={onStartScan} />
      <main className="flex-grow pt-[68px]">{children}</main>
      <Footer />
    </div>
  );
}

/* ── Root component ── */
export default function App() {
  const navigate = useNavigate();
  const { clearCurrentScan } = useScanStore();

  const goToDashboard = () => {
    navigate('/dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitDashboard = () => {
    clearCurrentScan();
    navigate('/');
  };

  return (
    <Routes>

      {/* ── Home / Landing ── */}
      <Route
        path="/"
        element={
          <PublicLayout onStartScan={goToDashboard}>
            <HomePage onStartScan={goToDashboard} />
          </PublicLayout>
        }
      />

      {/* ── Auth ── */}
      <Route path="/login"           element={<Login />} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password"  element={<ResetPassword />} />
      <Route path="/auth/callback"   element={<AuthCallback />} />

      {/* ── App ── */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard onExit={exitDashboard} />
          </ProtectedRoute>
        }
      />

      {/* ── Legal / Info pages ── */}
      <Route path="/privacy"    element={<PrivacyPolicy />} />
      <Route path="/terms"      element={<TermsOfService />} />
      <Route path="/security"   element={<SecurityOverview />} />
      <Route path="/technology" element={<Technology />} />
      <Route path="/hipaa"      element={<HIPAACompliance />} />

      {/* ── 404 ── */}
      <Route
        path="*"
        element={
          <PublicLayout onStartScan={goToDashboard}>
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
              <span className="material-symbols-outlined text-6xl text-outline-variant mb-4">search_off</span>
              <h1 className="text-[32px] font-semibold text-primary mb-3">Page Not Found</h1>
              <p className="text-[16px] text-on-surface-variant mb-8">
                The page you're looking for doesn't exist.
              </p>
              <button
                onClick={() => navigate('/')}
                className="bg-primary text-white text-[14px] font-semibold py-3 px-8 rounded-full hover:bg-primary-container transition-colors"
              >
                Back to Home
              </button>
            </div>
          </PublicLayout>
        }
      />
    </Routes>
  );
}

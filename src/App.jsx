import React, { Component, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CreditProvider } from './context/CreditContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import AboutModal from './components/AboutModal';
import FloatingAiCoach from './components/FloatingAiCoach';
import Footer from './components/Footer';
import LiquidGlassTransition from './components/LiquidGlassTransition';

// Multi-Page Routes (Shared Website + App)
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import LoanPage from './pages/LoanPage';
import YourDataPage from './pages/YourDataPage';
import LedgerPage from './pages/LedgerPage';
import ProfilePage from './pages/ProfilePage';

// App-Only Routes & Target Detection
import SettingsPage from './pages/app/SettingsPage';
import { isAppTarget } from './native/platform';

/**
 * Prevents any unexpected page render error from leaving the user on a blank/black screen.
 */
class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected view error' };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="neu-raised rounded-2xl p-6 max-w-md mx-auto my-8 flex flex-col items-center text-center gap-4">
          <AlertCircle className="w-8 h-8 text-[#B85D40]" />
          <div>
            <h2 className="text-base font-black text-[#1C2026]">Could not load this view</h2>
            <p className="text-xs text-[#575D66] mt-1">{this.state.errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              window.location.assign('/');
            }}
            className="min-h-[48px] px-5 py-2.5 rounded-full neu-btn-primary text-xs font-extrabold cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppLayout() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [fileToast, setFileToast] = useState(null);

  const isLoginPage = location.pathname === '/login';
  // True only when built with build:app or running inside Capacitor Android
  const appMode = isAppTarget();

  // Global download feedback toast for PDF, Passbook, and CSV exports
  useEffect(() => {
    let hideTimer;
    const onFileSaved = (e) => {
      if (!e?.detail) return;
      setFileToast(e.detail);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setFileToast(null), 4000);
    };
    window.addEventListener('credmitra-file-saved', onFileSaved);
    return () => {
      window.removeEventListener('credmitra-file-saved', onFileSaved);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-canvas text-text-main flex flex-col font-sans selection:bg-accent-blue selection:text-white overflow-x-hidden">
      {/* Top Navbar: Rendered across all main application pages */}
      {!isLoginPage && <Navbar onOpenAbout={() => setIsAboutOpen(true)} />}

      {/* Main Multi-Page Container with Liquid Glass Transition */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col">
        <RouteErrorBoundary resetKey={location.pathname}>
          <LiquidGlassTransition transitionKey={location.pathname}>
            <Routes location={location}>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loan"
              element={
                <ProtectedRoute>
                  <LoanPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/your-data"
              element={
                <ProtectedRoute>
                  <YourDataPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ledger"
              element={
                <ProtectedRoute>
                  <LedgerPage />
                </ProtectedRoute>
              }
            />
            {/* Backward compatibility redirect for old /data path */}
            <Route path="/data" element={<Navigate to="/your-data" replace />} />

            {/* App-Only Route: Settings hub replaces top-level Profile navigation on Android */}
            {appMode && (
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
            )}

            {/* Shared Route: Top-level on Website; drill-down from /settings on Android App */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </LiquidGlassTransition>
        </RouteErrorBoundary>
      </main>

      {/* Floating AI Financial Coach (on protected pages) */}
      {!isLoginPage && isAuthenticated && <FloatingAiCoach />}

      {/* About Modal */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {/* Global File Saved Toast Notification */}
      {fileToast && (
        <div className="fixed bottom-24 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-[60] pointer-events-none">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-bold backdrop-blur-md ${
              fileToast.success
                ? 'bg-[#DFE5DF]/95 border-[#3F6F58]/40 text-[#1C2026]'
                : 'bg-[#EAE0DC]/95 border-[#B85D40]/40 text-[#1C2026]'
            }`}
          >
            {fileToast.success ? (
              <CheckCircle2 className="w-4 h-4 text-[#3F6F58] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#B85D40] shrink-0" />
            )}
            <span className="leading-snug break-all">{fileToast.message}</span>
          </div>
        </div>
      )}

      {/* Minimal DPDP Footer */}
      {!isLoginPage && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CreditProvider>
          <AppLayout />
        </CreditProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

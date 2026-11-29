import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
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

function AppLayout() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const isLoginPage = location.pathname === '/login';
  // True only when built with build:app or running inside Capacitor Android
  const appMode = isAppTarget();

  return (
    <div className="min-h-screen bg-canvas text-text-main flex flex-col font-sans selection:bg-accent-blue selection:text-white overflow-x-hidden">
      {/* Top Navbar: Rendered across all main application pages */}
      {!isLoginPage && <Navbar onOpenAbout={() => setIsAboutOpen(true)} />}

      {/* Main Multi-Page Container with Liquid Glass Transition */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col">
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
      </main>

      {/* Floating AI Financial Coach (on protected pages) */}
      {!isLoginPage && isAuthenticated && <FloatingAiCoach />}

      {/* About Modal */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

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

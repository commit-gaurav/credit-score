import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';

export default function LoginPage() {
  const {
    isAuthenticated,
    loading,
    authError,
    setAuthError,
    checkAccountExists,
    registerWithIdentifier,
    loginWithIdentifier,
    handleGoogleSuccess,
    handleGoogleError,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  // Multi-step Email / Mobile auth state: 'identifier' -> 'login' | 'register'
  const [step, setStep] = useState('identifier');
  const [identifierInput, setIdentifierInput] = useState('');
  const [verifiedDisplay, setVerifiedDisplay] = useState('');
  const [recognizedName, setRecognizedName] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const activeError = formError || authError;

  const handleContinueIdentifier = (e) => {
    e.preventDefault();
    setFormError('');
    setAuthError('');

    const res = checkAccountExists(identifierInput);
    if (!res.valid) {
      setFormError(res.error);
      return;
    }

    setVerifiedDisplay(res.parsed.display);
    setPasswordInput('');
    if (res.exists) {
      setRecognizedName(res.account.name || 'User');
      setStep('login');
    } else {
      setUsernameInput('');
      setStep('register');
    }
  };

  const handleSubmitCredentials = async (e) => {
    e.preventDefault();
    setFormError('');
    setAuthError('');

    if (step === 'login') {
      const result = await loginWithIdentifier({
        identifier: identifierInput,
        password: passwordInput,
      });
      if (!result.success) {
        setFormError(result.error);
        return;
      }
      navigate(from, { replace: true });
      return;
    }

    const result = await registerWithIdentifier({
      identifier: identifierInput,
      username: usernameInput,
      password: passwordInput,
    });
    if (!result.success) {
      setFormError(result.error);
      return;
    }
    navigate(from, { replace: true });
  };

  const handleBackToIdentifier = () => {
    setStep('identifier');
    setPasswordInput('');
    setFormError('');
    setAuthError('');
  };

  return (
    <div className="min-h-screen bg-canvas text-text-main flex flex-col justify-center items-center px-4 py-8 select-none">
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        {/* Brand Icon & Heading */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-16 h-16 rounded-[22px] flex items-center justify-center bg-[#2F5D8A] shadow-[inset_1px_1px_3px_rgba(255,255,255,0.4),3px_5px_15px_rgba(47,93,138,0.4)] border border-white/60">
            <ShieldCheck className="w-9 h-9 text-[#FAF8F5]" strokeWidth={2.4} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-2">
            <span className="text-[#1C2026]">Cred</span>
            <span className="text-[#2F5D8A]">Mitra</span>
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-xs">
            Explainable Alternative Credit Intelligence & Algorithmic Fairness Platform
          </p>
        </div>

        {/* Neumorphic Login & Registration Card */}
        <div className="w-full neu-raised rounded-[26px] p-5 sm:p-8 border border-[rgba(59,103,144,0.22)] shadow-2xl flex flex-col gap-5 bg-gradient-to-b from-[#EAE6DF] to-[#E3E1DB]">
          <div className="text-center pb-2 border-b border-black/5">
            <h2 className="text-base sm:text-lg font-extrabold text-text-main">
              {step === 'identifier'
                ? 'Sign In or Create Account'
                : step === 'login'
                ? `Welcome Back, ${recognizedName}`
                : 'Complete Your Registration'}
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              {step === 'identifier'
                ? 'Continue with your Email, Mobile Number, or Google'
                : step === 'login'
                ? 'Enter your local password to restore your saved profile & scores'
                : 'Set your username and password — saved securely on this device'}
            </p>
          </div>

          {/* Inline Validation / Auth Error Feedback */}
          {activeError && (
            <div className="p-3 rounded-xl neu-surface-terracotta text-xs font-bold text-[#B85D40] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="text-[#1C2026] leading-snug">{activeError}</span>
            </div>
          )}

          {/* STEP 1: Enter Email or Mobile Number */}
          {step === 'identifier' ? (
            <form onSubmit={handleContinueIdentifier} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold text-text-muted uppercase tracking-wider px-1">
                  Email Address or Mobile No.
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 flex items-center gap-1 text-text-muted pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={identifierInput}
                    onChange={(e) => {
                      setIdentifierInput(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="name@email.com or 9876543210"
                    autoComplete="username"
                    className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl neu-inset bg-stone-100/60 text-sm font-semibold text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-[#2F5D8A]/40"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] neu-btn-primary neu-pill py-3 px-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* STEP 2A / 2B: Password Login OR First-Time Registration (Username + Password) */
            <form onSubmit={handleSubmitCredentials} className="flex flex-col gap-3.5">
              {/* Recognized / Selected Identifier Chip + Change Button */}
              <div className="neu-inset rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 bg-stone-100/50">
                <div className="flex items-center gap-2 min-w-0">
                  {verifiedDisplay.includes('@') ? (
                    <Mail className="w-4 h-4 text-[#2F5D8A] shrink-0" />
                  ) : (
                    <Phone className="w-4 h-4 text-[#3F6F58] shrink-0" />
                  )}
                  <span className="text-xs font-extrabold text-text-main truncate">
                    {verifiedDisplay}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleBackToIdentifier}
                  className="text-xs font-extrabold text-[#2F5D8A] hover:underline flex items-center gap-1 shrink-0 py-1 px-2 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change</span>
                </button>
              </div>

              {/* First-time User: Username field */}
              {step === 'register' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-extrabold text-text-muted uppercase tracking-wider px-1">
                    Username (Display Name)
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-text-muted absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => {
                        setUsernameInput(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl neu-inset bg-stone-100/60 text-sm font-semibold text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-[#2F5D8A]/40"
                    />
                  </div>
                </div>
              )}

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold text-text-muted uppercase tracking-wider px-1">
                  {step === 'register' ? 'Create Password' : 'Password'}
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-text-muted absolute left-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder={step === 'register' ? 'At least 4 characters' : 'Enter your password'}
                    autoComplete={step === 'register' ? 'new-password' : 'current-password'}
                    className="w-full min-h-[48px] pl-10 pr-12 py-2.5 rounded-2xl neu-inset bg-stone-100/60 text-sm font-semibold text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-[#2F5D8A]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 w-10 h-10 rounded-xl flex items-center justify-center text-text-muted hover:text-text-main cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] neu-btn-primary neu-pill py-3 px-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
              >
                <span>
                  {loading
                    ? 'Saving...'
                    : step === 'register'
                    ? 'Save Account & Continue'
                    : 'Sign In'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-2 w-full text-xs text-text-muted">
            <div className="flex-1 h-[1px] bg-black/10" />
            <span>or sign in with Google</span>
            <div className="flex-1 h-[1px] bg-black/10" />
          </div>

          {/* Google OAuth Button Container */}
          <div className="flex flex-col items-center justify-center gap-2.5">
            <div className="w-full flex justify-center overflow-hidden">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                shape="pill"
                theme="outline"
                size="large"
                text="signin_with"
                width="280"
              />
            </div>

            {typeof navigator !== 'undefined' && navigator.onLine === false && (
              <p className="text-[11px] font-semibold text-[#B87D28] text-center">
                Offline mode detected — use your Email or Mobile account above to access saved data offline.
              </p>
            )}
          </div>

          {/* On-Device Privacy Guarantee Banner */}
          <div className="neu-inset rounded-2xl p-4 bg-stone-100/50 border border-[rgba(59,103,144,0.18)] flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-text-main">
              <Lock className="w-4 h-4 text-[#2F5D8A] shrink-0" />
              <span>100% On-Device Privacy Guarantee</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Your credentials, banking statements, and SMS alerts stay <strong>100% on this device</strong>. Personal identifiers (PAN, Aadhaar, phone numbers) are scrubbed before credit scoring.
            </p>
          </div>

          {/* DPDP Compliance Tag (Sage Green) */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#3F6F58] font-bold pt-1 text-center">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6F58] shrink-0" />
            <span>Digital Personal Data Protection (DPDP) Compliant</span>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-[11px] text-text-muted text-center">
          CredMitra evaluates 6-month periodic cash flows for credit readiness.
        </p>
      </div>
    </div>
  );
}

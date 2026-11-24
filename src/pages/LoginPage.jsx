import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { ShieldCheck, Lock, EyeOff, CheckCircle2, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { isAuthenticated, handleGoogleSuccess, handleGoogleError, handleDemoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const onDemoClick = () => {
    handleDemoLogin('Gaurav Kumar', 'gaurav.kumar@example.com');
    navigate(from, { replace: true });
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
            <span className="text-[#1C2026]">AltScore</span>{' '}
            <span className="text-[#2F5D8A]">AI</span>
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-xs">
            Explainable Alternative Credit Intelligence & Algorithmic Fairness Platform
          </p>
        </div>

        {/* Neumorphic Login Card with Warm Subtle Gradient Surface & Border */}
        <div className="w-full neu-raised rounded-[26px] p-6 sm:p-8 border border-[rgba(59,103,144,0.22)] shadow-2xl flex flex-col gap-5 bg-gradient-to-b from-[#EAE6DF] to-[#E3E1DB]">
          <div className="text-center pb-2 border-b border-black/5">
            <h2 className="text-base sm:text-lg font-extrabold text-text-main">
              Sign In to Your Account
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Secure client-side authentication with Google
            </p>
          </div>

          {/* Google OAuth Button Container */}
          <div className="flex flex-col items-center justify-center gap-3 pt-2">
            <div className="w-full flex justify-center">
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

            <div className="flex items-center gap-2 my-1 w-full text-xs text-text-muted">
              <div className="flex-1 h-[1px] bg-black/10" />
              <span>or quick launch</span>
              <div className="flex-1 h-[1px] bg-black/10" />
            </div>

            {/* Instant Demo Sign-In Button (Extruded Slate Blue Neumorphic) */}
            <button
              onClick={onDemoClick}
              className="w-full neu-btn-primary neu-pill py-3 px-4 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span>Continue with Google One-Tap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* On-Device Privacy Guarantee Banner */}
          <div className="neu-inset rounded-2xl p-4 bg-stone-100/50 border border-[rgba(59,103,144,0.18)] flex flex-col gap-2 mt-2">
            <div className="flex items-center gap-2 text-xs font-bold text-text-main">
              <Lock className="w-4 h-4 text-[#2F5D8A]" />
              <span>100% On-Device Privacy Guarantee</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Your banking statements, CSV/PDF files, and SMS alerts are processed <strong>100% in local browser memory</strong>. Personal identifiers (PAN, Aadhaar, phone numbers) are scrubbed on-device. Zero financial data is ever stored on cloud servers.
            </p>
          </div>

          {/* DPDP Compliance Tag (Sage Green) */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#3F6F58] font-bold pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#3F6F58]" />
            <span>Digital Personal Data Protection (DPDP) Compliant</span>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-[11px] text-text-muted text-center">
          AltScore AI evaluates 6-month periodic cash flows for credit readiness.
        </p>
      </div>
    </div>
  );
}

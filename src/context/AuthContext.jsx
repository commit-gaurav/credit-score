import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { isNativeApp, saveData, loadData } from '../native/storageBridge';

const AuthContext = createContext();

// Default fallback client ID for local dev
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '984036511234-mockclientid00000000000000.apps.googleusercontent.com';

const AUTH_STORAGE_KEY = 'altscore_auth_user_v2';
const LOCAL_ACCOUNTS_KEY = 'credmitra_local_accounts_v1';

/**
 * Validates and normalizes an email address or 10-digit Indian mobile number
 * into a deterministic local account key.
 */
export function normalizeIdentifier(rawInput = '') {
  const trimmed = String(rawInput).trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your email address or mobile number.' };
  }

  // Email format check
  if (trimmed.includes('@')) {
    const lowerEmail = trimmed.toLowerCase();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lowerEmail);
    if (!isValidEmail) {
      return { valid: false, error: 'Please enter a valid email address.' };
    }
    return {
      valid: true,
      type: 'email',
      key: `email:${lowerEmail}`,
      value: lowerEmail,
      display: lowerEmail,
    };
  }

  // Phone number check: strip spaces, hyphens, parentheses, optional +91 / leading 0
  let digits = trimmed.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);

  if (!/^\d{10}$/.test(digits)) {
    return {
      valid: false,
      error: 'Enter a valid 10-digit mobile number or email address.',
    };
  }

  return {
    valid: true,
    type: 'phone',
    key: `phone:${digits}`,
    value: digits,
    display: `+91 ${digits}`,
  };
}

/**
 * Derives a stable per-user storage scope key so multiple local or Google accounts
 * on the same device maintain isolated financial records and scores.
 */
export function getUserScope(user) {
  if (!user) return null;
  if (user.accountKey) return String(user.accountKey).toLowerCase();
  if (user.sub) return `google:${String(user.sub).toLowerCase()}`;
  if (user.email) return `email:${String(user.email).trim().toLowerCase()}`;
  if (user.phone) return `phone:${String(user.phone).replace(/\D/g, '').slice(-10)}`;
  return user.accountId ? `id:${user.accountId}` : 'default';
}

/**
 * Computes a salted SHA-256 hash using Web Crypto, with a safe deterministic fallback
 * if Web Crypto is unavailable in restricted contexts.
 */
async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Deterministic fallback hash for environments without crypto.subtle
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

function readLocalAccountsSync() {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [localAccounts, setLocalAccounts] = useState(() => readLocalAccountsSync());
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Hydrate saved session and local accounts from native SQLite on Android startup
  useEffect(() => {
    if (!isNativeApp()) return;
    let cancelled = false;

    async function hydrateAuthFromNative() {
      const [savedAccounts, savedUser] = await Promise.all([
        loadData(LOCAL_ACCOUNTS_KEY, null, 'auth_global'),
        loadData(AUTH_STORAGE_KEY, null, 'auth_global'),
      ]);
      if (cancelled) return;

      if (Array.isArray(savedAccounts) && savedAccounts.length > 0) {
        setLocalAccounts(savedAccounts);
        try {
          localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(savedAccounts));
        } catch {}
      }

      if (savedUser && typeof savedUser === 'object') {
        setUser((prev) => prev || savedUser);
      }
    }

    hydrateAuthFromNative();
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep user session mirrored to localStorage & SQLite (no-op on Web SQLite)
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
        if (isNativeApp()) saveData(AUTH_STORAGE_KEY, user, 'auth_global');
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        if (isNativeApp()) saveData(AUTH_STORAGE_KEY, null, 'auth_global');
      }
    } catch {}
  }, [user]);

  const persistAccountsRegistry = useCallback((nextAccounts) => {
    setLocalAccounts(nextAccounts);
    try {
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(nextAccounts));
    } catch {}
    if (isNativeApp()) {
      saveData(LOCAL_ACCOUNTS_KEY, nextAccounts, 'auth_global');
    }
  }, []);

  // Step 1 check: Does an email or mobile number already exist locally?
  const checkAccountExists = useCallback(
    (rawIdentifier) => {
      const parsed = normalizeIdentifier(rawIdentifier);
      if (!parsed.valid) {
        return { valid: false, exists: false, error: parsed.error };
      }

      const existing = localAccounts.find((acc) => acc.accountKey === parsed.key) || null;
      return {
        valid: true,
        exists: Boolean(existing),
        account: existing
          ? { name: existing.name, display: parsed.display, type: parsed.type }
          : null,
        parsed,
      };
    },
    [localAccounts]
  );

  // First-time local user registration: Email/Phone + Username + Password saved on-device
  const registerWithIdentifier = async ({ identifier, username, password }) => {
    setAuthError('');
    const parsed = normalizeIdentifier(identifier);
    if (!parsed.valid) {
      return { success: false, error: parsed.error };
    }

    const cleanName = String(username || '').trim();
    if (cleanName.length < 2) {
      return { success: false, error: 'Please enter a username (at least 2 characters).' };
    }

    const rawPassword = String(password || '');
    if (rawPassword.length < 4) {
      return { success: false, error: 'Please create a password (at least 4 characters).' };
    }

    if (localAccounts.some((acc) => acc.accountKey === parsed.key)) {
      return { success: false, error: 'An account with this email or mobile number already exists.' };
    }

    setLoading(true);
    try {
      const salt = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const passwordHash = await hashPassword(rawPassword, salt);
      const accountId = `CM-${Math.floor(100000 + Math.random() * 900000)}`;
      const memberSince = new Date().toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      });

      const newAccountRecord = {
        accountKey: parsed.key,
        identifierType: parsed.type,
        identifier: parsed.display,
        name: cleanName,
        email: parsed.type === 'email' ? parsed.value : '',
        phone: parsed.type === 'phone' ? parsed.value : '',
        passwordHash,
        salt,
        accountId,
        memberSince,
        authProvider: 'local',
        createdAt: new Date().toISOString(),
      };

      const nextAccounts = [...localAccounts, newAccountRecord];
      persistAccountsRegistry(nextAccounts);

      const sessionUser = {
        name: newAccountRecord.name,
        email: newAccountRecord.email,
        phone: newAccountRecord.phone,
        identifier: newAccountRecord.identifier,
        accountKey: newAccountRecord.accountKey,
        accountId: newAccountRecord.accountId,
        memberSince: newAccountRecord.memberSince,
        picture: '',
        authProvider: 'local',
        loginTime: new Date().toISOString(),
      };
      setUser(sessionUser);
      return { success: true, user: sessionUser };
    } finally {
      setLoading(false);
    }
  };

  // Returning local user sign-in: verifies password against locally stored salted hash
  const loginWithIdentifier = async ({ identifier, password }) => {
    setAuthError('');
    const parsed = normalizeIdentifier(identifier);
    if (!parsed.valid) {
      return { success: false, error: parsed.error };
    }

    const account = localAccounts.find((acc) => acc.accountKey === parsed.key);
    if (!account) {
      return { success: false, error: 'No local account found for that email or mobile number.' };
    }

    const rawPassword = String(password || '');
    if (!rawPassword) {
      return { success: false, error: 'Please enter your password.' };
    }

    setLoading(true);
    try {
      const candidateHash = await hashPassword(rawPassword, account.salt);
      if (candidateHash !== account.passwordHash) {
        return { success: false, error: 'Incorrect password. Please try again.' };
      }

      const sessionUser = {
        name: account.name,
        email: account.email || '',
        phone: account.phone || '',
        identifier: account.identifier,
        accountKey: account.accountKey,
        accountId: account.accountId,
        memberSince: account.memberSince,
        city: account.city || '',
        picture: '',
        authProvider: 'local',
        loginTime: new Date().toISOString(),
      };
      setUser(sessionUser);
      return { success: true, user: sessionUser };
    } finally {
      setLoading(false);
    }
  };

  // Decode JWT from Google OAuth response
  const handleGoogleSuccess = (credentialResponse) => {
    setAuthError('');
    try {
      if (credentialResponse?.credential) {
        const base64Url = credentialResponse.credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decoded = JSON.parse(jsonPayload);
        const emailLower = decoded.email ? String(decoded.email).toLowerCase() : '';
        const accountKey = decoded.sub
          ? `google:${String(decoded.sub).toLowerCase()}`
          : emailLower
          ? `email:${emailLower}`
          : `google:${Date.now()}`;

        const newUser = {
          name: decoded.name || 'Verified User',
          email: emailLower || 'user@example.com',
          picture: decoded.picture || '',
          sub: decoded.sub,
          accountKey,
          accountId: `CM-${String(decoded.sub || '884920').slice(-6)}`,
          authProvider: 'google',
          loginTime: new Date().toISOString(),
        };
        setUser(newUser);
      }
    } catch (err) {
      console.error('Failed to parse Google OAuth credential:', err);
      setAuthError('Could not complete Google Sign-In. Please sign in with Email or Mobile instead.');
    }
  };

  const handleGoogleError = () => {
    console.warn('Google Sign-In failed or cancelled.');
    setAuthError(
      'Google Sign-In is unavailable or requires a configured OAuth Client ID. You can sign in directly with Email or Mobile above.'
    );
  };

  const updateProfile = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...updatedFields };
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      if (isNativeApp()) saveData(AUTH_STORAGE_KEY, updated, 'auth_global');

      // Keep local account registry synced when profile fields like phone/city/name update
      if (updated.accountKey && updated.authProvider === 'local') {
        const nextAccounts = localAccounts.map((acc) =>
          acc.accountKey === updated.accountKey ? { ...acc, ...updatedFields } : acc
        );
        persistAccountsRegistry(nextAccounts);
      }
      return updated;
    });
  };

  const logout = () => {
    setAuthError('');
    setUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {}
    if (isNativeApp()) saveData(AUTH_STORAGE_KEY, null, 'auth_global');
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthContext.Provider
        value={{
          user,
          isAuthenticated: !!user,
          loading,
          authError,
          setAuthError,
          checkAccountExists,
          registerWithIdentifier,
          loginWithIdentifier,
          handleGoogleSuccess,
          handleGoogleError,
          updateProfile,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    </GoogleOAuthProvider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

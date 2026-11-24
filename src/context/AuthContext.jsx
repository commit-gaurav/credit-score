import React, { createContext, useContext, useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';

const AuthContext = createContext();

// Default fallback client ID for local dev
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '984036511234-mockclientid00000000000000.apps.googleusercontent.com';

const AUTH_STORAGE_KEY = 'altscore_auth_user_v2';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // Sync user state to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  // Decode JWT from Google OAuth response
  const handleGoogleSuccess = (credentialResponse) => {
    try {
      if (credentialResponse?.credential) {
        // Simple base64 JWT payload decode without external library
        const base64Url = credentialResponse.credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decoded = JSON.parse(jsonPayload);

        const newUser = {
          name: decoded.name || 'Verified User',
          email: decoded.email || 'user@example.com',
          picture: decoded.picture || '',
          sub: decoded.sub,
          accountId: `ALT-${Math.floor(100000 + Math.random() * 900000)}`,
          loginTime: new Date().toISOString(),
        };
        setUser(newUser);
      }
    } catch (err) {
      console.error('Failed to parse Google OAuth credential:', err);
      // Fallback mock user if JWT parsing fails
      handleDemoLogin();
    }
  };

  const handleGoogleError = () => {
    console.warn('Google Sign-In failed or cancelled.');
  };

  // Instant one-click login for testing and demo
  const handleDemoLogin = (customName = 'Gaurav Kumar', customEmail = 'gaurav.kumar@example.com') => {
    const demoUser = {
      name: customName,
      email: customEmail,
      picture: '',
      accountId: 'ALT-884920',
      loginTime: new Date().toISOString(),
    };
    setUser(demoUser);
  };

  const updateProfile = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...updatedFields };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthContext.Provider
        value={{
          user,
          isAuthenticated: !!user,
          loading,
          handleGoogleSuccess,
          handleGoogleError,
          handleDemoLogin,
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

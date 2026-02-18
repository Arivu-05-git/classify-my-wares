import React, { createContext, useContext, useEffect, useState } from "react";

type AuthContextType = {
  isAuthenticated: boolean;
  user: string | null;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = "cmw_auth_user";

export const AuthProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [user, setUser] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, user);
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors for now
    }
  }, [user]);

  const signIn = async (username: string, password: string) => {
    // Try server-side signin via Supabase Edge Function (auth)
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth/signin`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: username, password }),
      });

      if (!res.ok) {
        // fallback to placeholder behavior
        throw new Error('Server signin failed');
      }

      const data = await res.json();
      // Assume server returns { ok: true, user: { email, name, id } }
      if (data?.ok && data.user?.email) {
        setUser(data.user.email);
        return;
      }
    } catch (err) {
      // fallback to local placeholder sign-in for development
      await new Promise((r) => setTimeout(r, 300));
      setUser(username);
    }
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth/signup`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || 'Signup failed');
      }

      // on success, sign the user in locally
      setUser(email);
    } catch (err) {
      // fallback placeholder
      await new Promise((r) => setTimeout(r, 400));
      setUser(email);
    }
  };

  const signOut = () => {
    setUser(null);
  };

  const value: AuthContextType = {
    isAuthenticated: Boolean(user),
    user,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export default useAuth;

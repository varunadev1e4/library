import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]             = useState(null);   // profile row
  const [session, setSession]       = useState(null);   // supabase session
  const [loading, setLoading]       = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser) { setUser(null); setIsAuthenticated(false); return; }
    try {
      const profile = await authApi.getProfile(authUser.id);
      setUser(profile);
      setIsAuthenticated(true);
    } catch {
      // Profile might not exist yet (trigger still running)
      setTimeout(() => loadProfile(authUser), 800);
    }
  }, []);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        loadProfile(session.user).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        await loadProfile(session.user);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password });
    // Profile is loaded via onAuthStateChange
    return data;
  }, []);

  const register = useCallback(async ({ name, email, password, phone }) => {
    const data = await authApi.register({ name, email, password, phone });
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setSession(null);
    setIsAuthenticated(false);
  }, []);

  const updateUser = useCallback((updated) => setUser(updated), []);

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user, session, loading, isAuthenticated, isAdmin,
      login, register, logout, updateUser,
      userId: session?.user?.id,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

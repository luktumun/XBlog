import React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("xblog-token");
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    api("/auth/me")
      .then(({ user: currentUser }) => {
        if (active && localStorage.getItem("xblog-token") === token) setUser(currentUser);
      })
      .catch(() => {
        if (active && localStorage.getItem("xblog-token") === token) localStorage.removeItem("xblog-token");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const acceptSession = useCallback(async credentials => {
    localStorage.setItem("xblog-token", credentials.token);
    const currentUser = { ...credentials.user, id: credentials.user.id || credentials.user._id };
    setUser(currentUser);
    setTransitioning(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    setTransitioning(false);
    return currentUser;
  }, []);
  const refreshUser = useCallback(async () => {
    const { user: currentUser } = await api("/auth/me");
    setUser(currentUser);
    return currentUser;
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem("xblog-token");
    setUser(null);
  }, []);
  const value = useMemo(() => ({
    user,
    loading,
    transitioning,
    acceptSession,
    refreshUser,
    logout
  }), [user, loading, transitioning, acceptSession, refreshUser, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

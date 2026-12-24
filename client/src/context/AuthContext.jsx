import React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem("xblog-token")) {
      setLoading(false);
      return;
    }
    api("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => localStorage.removeItem("xblog-token"))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async acceptSession(credentials) {
      localStorage.setItem("xblog-token", credentials.token);
      const currentUser = { ...credentials.user, id: credentials.user.id || credentials.user._id };
      setUser(currentUser);
      return currentUser;
    },
    async refreshUser() {
      const { user: currentUser } = await api("/auth/me");
      setUser(currentUser);
      return currentUser;
    },
    logout() {
      localStorage.removeItem("xblog-token");
      setUser(null);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

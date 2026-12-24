import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { DEFAULT_AVATAR_URL } from "../utils/constants";

let firebaseApp;
async function googleSignIn() {
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
  };
  if (Object.values(config).some(value => !value)) throw new Error("Google sign-in is not configured");
  const { initializeApp, getApps } = await import("firebase/app");
  const { getAuth, GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
  firebaseApp ||= getApps()[0] || initializeApp(config);
  const result = await signInWithPopup(getAuth(firebaseApp), new GoogleAuthProvider());
  return {
    name: result.user.displayName || result.user.email?.split("@")[0] || "",
    email: result.user.email || "",
    avatar: result.user.photoURL || ""
  };
}

export function AuthPage({ signup = false }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { acceptSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const finish = async credentials => {
    await acceptSession(credentials);
    navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
  };
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(form.entries());
      await finish(await api(`/auth/${signup ? "register" : "login"}`, { method: "POST", body }));
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true);
    setError("");
    try {
      const profile = await googleSignIn();
      await finish(await api("/auth/google-login", { method: "POST", body: profile }));
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  return (
    <main className="auth-page">
      <section className="auth-intro">
        <span className="eyebrow">A home for your ideas</span>
        <h1>{signup ? "Make room for\nwhat you think." : "Welcome back\nto the story."}</h1>
        <p>Thoughtful writing starts with a little space. Find yours here.</p>
      </section>
      <form className="form-panel auth-form" onSubmit={submit}>
        <h2>{signup ? "Create your account" : "Log in to XBlog"}</h2>
        {signup && <><label htmlFor="name">Name</label><input id="name" name="name" autoComplete="name" required maxLength="80" /></>}
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        {signup && <><label htmlFor="avatar">Avatar URL</label><input id="avatar" name="avatar" type="url" defaultValue={DEFAULT_AVATAR_URL} /></>}
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required />
        {error && <p className="form-error">{error}</p>}
        <button className="button full-width" type="submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</button>
        <div className="divider"><span>or</span></div>
        <button className="button button-outline full-width" type="button" onClick={google} disabled={busy}>Continue with Google</button>
        <p className="auth-switch">{signup ? "Already have an account?" : "New to XBlog?"} <Link to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link></p>
      </form>
    </main>
  );
}

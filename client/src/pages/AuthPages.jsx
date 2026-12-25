import React from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect
} from "firebase/auth";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

let firebaseApp;
let redirectResultPromise;
let redirectResultHandled = false;
const googleRedirectPendingKey = "xblog-google-redirect-pending";
const googleRedirectErrorKey = "xblog-google-redirect-error";
const googleRedirectErrorMessage = "The Google sign-in popup was blocked, and the redirect returned no signed-in user. Allow pop-ups for this site and try again.";
const deployedAuthHost = "x-blog-six.vercel.app";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: window.location.hostname === deployedAuthHost
    ? deployedAuthHost
    : import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

function getFirebaseAuth() {
  if (Object.values(firebaseConfig).some(value => !value)) {
    throw new Error("Google sign-in is not configured");
  }
  firebaseApp ||= getApps()[0] || initializeApp(firebaseConfig);
  return getAuth(firebaseApp);
}

async function exchangeGoogleUser(user) {
  const idToken = await user.getIdToken();
  return api("/auth/google", { method: "POST", body: { idToken } });
}

async function googleSignIn(auth) {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (reason) {
    if (reason.code !== "auth/popup-blocked") throw reason;
    sessionStorage.setItem(googleRedirectPendingKey, "true");
    try {
      await signInWithRedirect(auth, provider);
    } catch (redirectError) {
      sessionStorage.removeItem(googleRedirectPendingKey);
      throw redirectError;
    }
    return null;
  }
}

function getGoogleRedirectResult() {
  redirectResultPromise ||= getRedirectResult(getFirebaseAuth());
  return redirectResultPromise;
}

function hasFirebaseConfig() {
  return Object.values(firebaseConfig).every(Boolean);
}

export function GoogleRedirectHandler() {
  const { acceptSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!hasFirebaseConfig() || redirectResultHandled) return undefined;
    let active = true;
    const auth = getFirebaseAuth();
    auth.authStateReady()
      .then(() => getGoogleRedirectResult())
      .then(async result => {
        const redirectPending = sessionStorage.getItem(googleRedirectPendingKey) === "true";
        const firebaseUser = result?.user || (redirectPending ? auth.currentUser : null);
        if (!active || redirectResultHandled) return;
        if (!firebaseUser) {
          if (redirectPending) {
            sessionStorage.removeItem(googleRedirectPendingKey);
            sessionStorage.setItem(googleRedirectErrorKey, googleRedirectErrorMessage);
            navigate("/login", {
              replace: true,
              state: { googleError: googleRedirectErrorMessage }
            });
          }
          return;
        }
        redirectResultHandled = true;
        try {
          const credentials = await exchangeGoogleUser(firebaseUser);
          sessionStorage.removeItem(googleRedirectPendingKey);
          if (active) {
            await acceptSession(credentials);
            navigate("/dashboard", { replace: true });
          }
        } catch (reason) {
          redirectResultHandled = false;
          throw reason;
        }
      })
      .catch(reason => {
        if (active) {
          const message = reason?.message || "Google sign-in failed. Please try again.";
          sessionStorage.removeItem(googleRedirectPendingKey);
          sessionStorage.setItem(googleRedirectErrorKey, message);
          navigate("/login", { replace: true, state: { googleError: message } });
        }
      });
    return () => { active = false; };
  }, [acceptSession, navigate]);

  return null;
}

export function AuthPage({ signup = false }) {
  const location = useLocation();
  const [error, setError] = useState(
    location.state?.googleError || sessionStorage.getItem(googleRedirectErrorKey) || ""
  );
  const [busy, setBusy] = useState(false);
  const { acceptSession, user } = useAuth();
  const navigate = useNavigate();
  const finish = useCallback(async credentials => {
    await acceptSession(credentials);
    navigate("/dashboard", { replace: true });
  }, [acceptSession, navigate]);

  useEffect(() => {
    const savedError = sessionStorage.getItem(googleRedirectErrorKey);
    const message = location.state?.googleError || savedError;
    if (message) {
      setError(message);
      sessionStorage.removeItem(googleRedirectErrorKey);
    }
  }, [location.state]);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    sessionStorage.removeItem(googleRedirectErrorKey);
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(form.entries());
      await finish(await api(`/auth/${signup ? "register" : "login"}`, { method: "POST", body }));
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  async function google() {
    sessionStorage.removeItem(googleRedirectErrorKey);
    setBusy(true);
    setError("");
    try {
      const auth = getFirebaseAuth();
      const user = await googleSignIn(auth);
      if (user) {
        await finish(await exchangeGoogleUser(user));
      }
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  if (user) return <Navigate to="/dashboard" replace />;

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
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button full-width" type="submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</button>
        <div className="divider"><span>or</span></div>
        <button className="button button-outline full-width" type="button" onClick={google} disabled={busy}>{signup ? "Sign Up with Google" : "Login with Google"}</button>
        <p className="auth-switch">{signup ? "Already have an account?" : "New to XBlog?"} <Link to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link></p>
      </form>
    </main>
  );
}

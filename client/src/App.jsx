import React from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import RouteGuard from "./components/RouteGuard";
import { AuthProvider } from "./context/AuthContext";
import { AuthPage, GoogleRedirectHandler } from "./pages/AuthPages";
import Admin from "./pages/Admin";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import { PostDetail, PostEditor } from "./pages/Posts";
import "./styles.css";

export default function App() {
  return <AuthProvider><BrowserRouter><GoogleRedirectHandler /><Navbar /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<AuthPage />} />
    <Route path="/signup" element={<AuthPage signup />} />
    <Route path="/posts/:id" element={<PostDetail />} />
    <Route path="/posts/new" element={<RouteGuard><PostEditor /></RouteGuard>} />
    <Route path="/posts/:id/edit" element={<RouteGuard><PostEditor edit /></RouteGuard>} />
    <Route path="/dashboard" element={<RouteGuard><Dashboard /></RouteGuard>} />
    <Route path="/profile" element={<RouteGuard><Profile /></RouteGuard>} />
    <Route path="/admin" element={<RouteGuard admin><Admin /></RouteGuard>} />
    <Route path="*" element={<main className="narrow-page"><h1>Page not found</h1><a href="/">Return home</a></main>} />
  </Routes><footer className="footer"><Link to="/">xblog.</Link><span>Good ideas deserve to be read.</span><span>© {new Date().getFullYear()} XBlog</span></footer></BrowserRouter></AuthProvider>;
}

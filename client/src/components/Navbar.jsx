import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div className="nav-wrap">
        <Link className="brand" to="/">x<span>blog</span><i>.</i></Link>
        <nav aria-label="Main navigation">
          <NavLink to="/">Explore</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-actions">
          {user ? <>
            <Link className="avatar-link" to="/profile" title="Profile">
              {user.avatar ? <img src={user.avatar} alt="" /> : <span>{user.name?.[0]?.toUpperCase()}</span>}
            </Link>
            <button type="button" className="text-button" onClick={logout}>Log out</button>
          </> : <>
            <Link className="text-button" to="/login">Log in</Link>
            <Link className="button button-small" to="/signup">Get started</Link>
          </>}
        </div>
      </div>
    </header>
  );
}

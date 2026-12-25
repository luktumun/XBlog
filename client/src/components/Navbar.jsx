import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div className="nav-wrap">
        <nav aria-label="Main navigation">
          <Link className="brand" to="/">Blog App</Link>
          <NavLink to="/">Home</NavLink>
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && <NavLink to="/profile">Profile</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-actions">
          {user ? <>
            <Link className="avatar-link" to="/profile" title="Profile">
              {user.avatar ? <img src={user.avatar} alt="" /> : <span>{user.name?.[0]?.toUpperCase()}</span>}
            </Link>
            <button type="button" className="text-button" onClick={logout}>Logout</button>
          </> : <>
            <Link className="text-button" to="/login">Login</Link>
            <Link className="button button-small" to="/signup">Signup</Link>
          </>}
        </div>
      </div>
    </header>
  );
}

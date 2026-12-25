import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [avatarMessage, setAvatarMessage] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  useEffect(() => {
    api("/users/me/posts").then(setPosts)
      .catch(reason => setError(reason.message));
  }, [user.id]);
  async function deletePost(postId) {
    if (!window.confirm("Delete this story? This cannot be undone.")) return;
    try {
      await api(`/posts/${postId}`, { method: "DELETE" });
      setPosts(current => current.filter(post => post._id !== postId));
    } catch (reason) { setError(reason.message); }
  }
  async function uploadAvatar(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setAvatarBusy(true);
    setAvatarError("");
    setAvatarMessage("");
    try {
      const file = formElement.elements.avatarFile.files[0];
      const upload = new FormData();
      upload.append("image", file);
      const { url } = await api("/uploads", { method: "POST", body: upload });
      await api("/users/me", { method: "PUT", body: { avatar: url } });
      await refreshUser();
      formElement.reset();
      setAvatarMessage("Your avatar has been updated.");
    } catch (reason) { setAvatarError(reason.message); }
    finally { setAvatarBusy(false); }
  }
  return <main className="feed-section dashboard-page"><div className="section-heading"><div><span className="eyebrow">Your corner of XBlog</span><h1>My Posts</h1></div><Link className="button" to="/posts/new">+ Create Post</Link></div><section className="dashboard-avatar"><div className="dashboard-avatar-image">{user.avatar ? <img src={user.avatar} alt={`${user.name}'s avatar`} /> : user.name.charAt(0).toUpperCase()}</div><div className="dashboard-avatar-content"><h2>Profile photo</h2><p>Choose an image to personalize your account.</p><form className="dashboard-avatar-form" onSubmit={uploadAvatar}><label className="visually-hidden" htmlFor="dashboard-avatar-file">Choose an avatar image</label><input id="dashboard-avatar-file" name="avatarFile" type="file" accept="image/*" required /><button className="button button-small" type="submit" disabled={avatarBusy}>{avatarBusy ? "Uploading…" : "Upload avatar"}</button></form>{avatarMessage && <p className="success-text" role="status">{avatarMessage}</p>}{avatarError && <p className="form-error" role="alert">{avatarError}</p>}</div></section>{error && <p className="notice">{error}</p>}{posts.length ? <div className="post-grid">{posts.map(post => <PostCard key={post._id} post={post} editUrl={`/posts/${post._id}/edit`} onDelete={deletePost} />)}</div> : !error && <div className="empty-state"><span>✍</span><h3>Your next story starts here</h3><p>You haven't published a post yet.</p><Link to="/posts/new">Write your first story ↗</Link></div>}</main>;
}

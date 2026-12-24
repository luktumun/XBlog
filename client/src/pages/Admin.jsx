import React from "react";
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api("/admin/dashboard"), api("/admin/posts")])
      .then(([summary, result]) => { setStats(summary); setPosts(result.posts); })
      .catch(reason => setError(reason.message));
  }, []);
  async function remove(id) {
    if (!window.confirm("Delete this story?")) return;
    try { await api(`/posts/${id}`, { method: "DELETE" }); setPosts(current => current.filter(post => post._id !== id)); }
    catch (reason) { setError(reason.message); }
  }
  return <main className="feed-section admin-page"><span className="eyebrow">Manage the community</span><h1>Admin dashboard</h1>{error && <p className="form-error">{error}</p>}{stats && <div className="stats-row"><div><strong>{stats.users}</strong><span>Members</span></div><div><strong>{stats.posts}</strong><span>Stories</span></div></div>}<h2>All stories</h2><div className="admin-table"><div className="table-head"><span>Story</span><span>Author</span><span>Published</span><span>Action</span></div>{posts.map(post => <div className="table-row" key={post._id}><span>{post.title}</span><span>{post.author?.name}</span><span>{new Date(post.createdAt).toLocaleDateString()}</span><button type="button" className="text-button danger-text" onClick={() => remove(post._id)}>Delete</button></div>)}</div></main>;
}

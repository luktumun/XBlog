import React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PostForm from "../components/PostForm";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export function PostEditor({ edit = false }) {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    if (edit) api(`/posts/${id}`).then(setPost).catch(reason => setError(reason.message));
  }, [edit, id]);
  if (edit && !post && !error) return <div className="loading">Loading story…</div>;
  return <main className="narrow-page"><Link to="/dashboard" className="back-link">← Back to dashboard</Link><span className="eyebrow">{edit ? "Your words, refined" : "Put it into words"}</span><h1>{edit ? "Edit your story" : "Write a story"}</h1>{error && <p className="form-error">{error}</p>}<PostForm post={post} onSave={saved => navigate(`/posts/${saved._id}`)} /></main>;
}

export function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    try { setData(await api(`/posts/${id}`)); setError(""); }
    catch (reason) { setError(reason.message); }
  }
  useEffect(() => { load(); }, [id]);
  async function like() {
    try { await api(`/posts/${id}/like`, { method: "POST" }); await load(); }
    catch (reason) { setError(reason.message); }
  }
  async function addComment(event) {
    event.preventDefault();
    setBusy(true);
    try { await api(`/posts/${id}/comments`, { method: "POST", body: { text: comment } }); setComment(""); await load(); }
    catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  async function deleteComment(commentId) {
    try { await api(`/comments/${commentId}`, { method: "DELETE" }); await load(); }
    catch (reason) { setError(reason.message); }
  }
  async function deletePost() {
    if (!window.confirm("Delete this story? This cannot be undone.")) return;
    try { await api(`/posts/${id}`, { method: "DELETE" }); navigate("/dashboard"); }
    catch (reason) { setError(reason.message); }
  }
  if (error && !data) return <main className="narrow-page"><p className="notice">{error}</p></main>;
  if (!data) return <div className="loading">Loading story…</div>;
  const post = data;
  const comments = data.comments || [];
  const owner = user && (user.id === post.author?._id || user.role === "admin");
  return (
    <main className="article-page">
      <Link to="/" className="back-link">← Back to stories</Link>
      <article>
        {post.image && <img className="article-cover" src={post.image} alt="" />}
        <div className="article-content">
          <div className="tag-row">{post.tags?.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
          <h1>{post.title}</h1>
          <div className="article-byline"><span className="author-avatar">{post.author?.avatar ? <img src={post.author.avatar} alt="" /> : post.author?.name?.[0]}</span><span>{post.author?.name}</span><span>·</span><span>{new Date(post.createdAt).toLocaleDateString()}</span></div>
          <div className="article-text">{post.content}</div>
          <div className="article-actions">
            <button type="button" className={`like-button ${post.likedByCurrentUser ? "is-liked" : ""}`} onClick={like}>♥ <span>{post.likes?.length || 0}</span> Like</button>
            {owner && <div><Link className="text-button" to={`/posts/${id}/edit`}>Edit story</Link><button type="button" className="text-button danger-text" onClick={deletePost}>Delete story</button></div>}
          </div>
        </div>
      </article>
      <section className="comments-section">
        <h2>Conversation <span>{comments.length}</span></h2>
        {user ? <form className="comment-form" onSubmit={addComment}><textarea name="content" aria-label="Write a comment" rows="3" required placeholder="Add a thoughtful comment…" value={comment} onChange={event => setComment(event.target.value)} /><button className="button button-small" type="submit" disabled={busy}>Post comment</button></form> : <p><Link to="/login">Log in</Link> to join the conversation.</p>}
        {error && <p className="form-error">{error}</p>}
        <div className="comment-list">{comments.map(item => <article className="comment" key={item._id}><span className="author-avatar">{item.author?.avatar ? <img src={item.author.avatar} alt="" /> : item.author?.name?.[0]}</span><div><div className="comment-meta"><strong>{item.author?.name}</strong><time>{new Date(item.createdAt).toLocaleDateString()}</time></div><p>{item.text}</p></div>{user && (user.id === item.author?._id || user.role === "admin") && <button type="button" className="icon-button" aria-label="Delete comment" onClick={() => deleteComment(item._id)}>×</button>}</article>)}</div>
      </section>
    </main>
  );
}

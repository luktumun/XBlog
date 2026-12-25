import React from "react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PostCard from "../components/PostCard";
import { api } from "../services/api";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(params.get("q") || "");
  const [tag, setTag] = useState(params.get("tag") || "");
  useEffect(() => {
    api(`/posts?${params.toString()}`)
      .then(result => { setPosts(result); setError(""); })
      .catch(reason => setError(reason.message));
  }, [params]);
  function search(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    if (query.trim()) next.set("q", query.trim());
    if (tag.trim()) next.set("tag", tag.trim());
    setParams(next);
  }
  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <span className="eyebrow">Ideas are better when shared</span>
          <h1>Stories worth<br /><em>stopping for.</em></h1>
          <p>Discover fresh perspectives, thoughtful reads, and the people behind them.</p>
          <Link className="button" to="/signup">Start writing <span aria-hidden="true">↗</span></Link>
          <span className="hero-mark" aria-hidden="true">✳</span>
        </div>
      </section>
      <section className="feed-section">
        <div className="section-heading">
          <div><span className="eyebrow">The latest</span><h2>Explore Posts</h2></div>
          <form className="search-form" onSubmit={search}>
            <input name="q" aria-label="Search by keyword" placeholder="Search by keyword..." value={query} onChange={event => setQuery(event.target.value)} />
            <input name="tag" aria-label="Filter by tags" placeholder="Filter by tags (comma-separated)" value={tag} onChange={event => setTag(event.target.value)} />
            <button type="submit" className="button button-small">Search</button>
          </form>
        </div>
        {error ? <p className="notice">{error}. Start the server and connect MongoDB to load stories.</p> : posts.length ? <div className="post-grid">{posts.map(post => <PostCard key={post._id} post={post} />)}</div> : <div className="empty-state"><span>✳</span><h3>No stories just yet</h3><p>Be the first to share something worth reading.</p><Link to="/signup">Join the conversation ↗</Link></div>}
      </section>
    </main>
  );
}

import React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function Dashboard() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/users/me/posts").then(setPosts)
      .catch(reason => setError(reason.message));
  }, [user.id]);
  return <main className="feed-section dashboard-page"><div className="section-heading"><div><span className="eyebrow">Your corner of XBlog</span><h1>My dashboard</h1></div><Link className="button" to="/posts/new">Write a story <span>↗</span></Link></div>{error && <p className="notice">{error}</p>}{posts.length ? <div className="post-grid">{posts.map(post => <PostCard key={post._id} post={post} />)}</div> : !error && <div className="empty-state"><span>✍</span><h3>Your next story starts here</h3><p>You haven't published a post yet.</p><Link to="/posts/new">Write your first story ↗</Link></div>}</main>;
}

import React from "react";
import { Link } from "react-router-dom";

export default function PostCard({ post, editUrl, onDelete }) {
  const author = post.author?.name || "XBlog author";
  return (
    <article className="post-card">
      <Link to={`/posts/${post._id}`} className="card-cover">
        {post.image ? <img src={post.image} alt="" /> : <div className="cover-placeholder"><span>✳</span></div>}
      </Link>
      <div className="card-body">
        <div className="tag-row">{post.tags?.slice(0, 2).map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
        <h2><Link to={`/posts/${post._id}`}>{post.title}</Link></h2>
        <p>{post.content}</p>
        <Link className="text-button" to={`/posts/${post._id}`}>View</Link>
        {editUrl && <Link className="text-button" to={editUrl}>Edit</Link>}
        {onDelete && <button type="button" className="text-button danger-text" onClick={() => onDelete(post._id)}>Delete</button>}
        <div className="card-meta">
          <span className="author-avatar">{post.author?.avatar ? <img src={post.author.avatar} alt="" /> : author[0]?.toUpperCase()}</span>
          <span>{author}</span>
          <span className="meta-spacer" />
          <span>♥ {post.likes?.length || 0}</span>
        </div>
      </div>
    </article>
  );
}

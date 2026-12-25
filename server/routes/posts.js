import { Router } from "express";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const canManage = (post, user) => String(post.author._id || post.author) === String(user.id) || user.role === "admin";

router.get("/", async (req, res, next) => {
  try {
    if ((req.query.q !== undefined && typeof req.query.q !== "string") ||
      (req.query.tag !== undefined && typeof req.query.tag !== "string")) {
      return res.status(400).json({ message: "Search query and tag must be strings" });
    }
    const filter = {};
    if (req.query.q?.trim()) filter.$text = { $search: req.query.q.trim() };
    if (req.query.tag?.trim()) filter.tags = req.query.tag.trim().toLowerCase();
    const posts = await Post.find(filter)
      .populate("author", "name email avatar")
      .populate("likes", "_id")
      .sort({ createdAt: -1 });
    const postIds = posts.map(post => post._id);
    const comments = await Comment.find({ post: { $in: postIds } }).populate("author", "name email").sort({ createdAt: 1 });
    const commentsByPost = new Map();
    for (const comment of comments) {
      const key = String(comment.post);
      commentsByPost.set(key, [...(commentsByPost.get(key) || []), comment]);
    }
    res.json(posts.map(post => ({
      ...post.toObject(),
      comments: commentsByPost.get(String(post._id)) || [],
      totalLikes: post.likes.length,
      likedByCurrentUser: Boolean(req.user && post.likes.some(like => String(like._id) === String(req.user._id)))
    })));
  } catch (error) { next(error); }
});

router.post("/", authenticate, async (req, res, next) => {
  try {
    const { title, content, image = "", tags = [] } = req.body || {};
    if (typeof title !== "string" || !title.trim() || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }
    if (typeof image !== "string" ||
      (!Array.isArray(tags) && typeof tags !== "string") ||
      (Array.isArray(tags) && tags.some(tag => typeof tag !== "string"))) {
      return res.status(400).json({ message: "Image must be a URL and tags must be strings" });
    }
    const post = await Post.create({
      title: title.trim(),
      content,
      image,
      tags: Array.isArray(tags) ? tags : String(tags).split(","),
      author: req.user._id
    });
    res.status(201).json({ ...post.toObject(), comments: [] });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate("author", "name email avatar").populate("likes", "_id");
    if (!post) return res.status(404).json({ message: "Post not found" });
    const comments = await Comment.find({ post: post._id }).populate("author", "name email avatar").sort({ createdAt: 1 });
    res.json({
      ...post.toObject(),
      comments,
      totalLikes: post.likes.length,
      likedByCurrentUser: Boolean(req.user && post.likes.some(like => String(like._id) === String(req.user._id)))
    });
  } catch (error) { next(error); }
});

async function updatePost(req, res, next) {
  try {
    const updates = req.body || {};
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!canManage(post, req.user)) return res.status(403).json({ message: "You cannot edit this post" });
    for (const field of ["title", "content", "image", "tags"]) {
      if (updates[field] !== undefined) {
        if (field === "title" && (typeof updates.title !== "string" || !updates.title.trim())) {
          return res.status(400).json({ message: "Title must be a non-empty string" });
        }
        if (field === "content" && (typeof updates.content !== "string" || !updates.content.trim())) {
          return res.status(400).json({ message: "Content must be a non-empty string" });
        }
        if (field === "image" && typeof updates.image !== "string") {
          return res.status(400).json({ message: "Image must be a URL string" });
        }
        if (field === "tags" && !Array.isArray(updates.tags) &&
          (typeof updates.tags !== "string" ||
            (updates.tags.trim() !== "" && !updates.tags.split(",").every(tag => tag.trim())))) {
          return res.status(400).json({ message: "Tags must be strings" });
        }
        if (field === "tags" && Array.isArray(updates.tags) &&
          updates.tags.some(tag => typeof tag !== "string" || !tag.trim())) {
          return res.status(400).json({ message: "Tags must be non-empty strings" });
        }
        post[field] = field === "tags" && !Array.isArray(updates[field])
          ? String(updates[field]).split(",").filter(tag => tag.trim()) : updates[field];
      }
    }
    await post.save();
    const comments = await Comment.find({ post: post._id });
    res.json({ ...post.toObject(), comments });
  } catch (error) { next(error); }
}

router.post("/:id", authenticate, updatePost);
router.put("/:id", authenticate, updatePost);
router.patch("/:id", authenticate, updatePost);

router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!canManage(post, req.user)) return res.status(403).json({ message: "You cannot delete this post" });
    await Promise.all([post.deleteOne(), Comment.deleteMany({ post: post._id })]);
    res.json({ message: "Post deleted successfully" });
  } catch (error) { next(error); }
});

async function toggleLike(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    const hasLiked = post.likes.some(id => String(id) === String(req.user._id));
    const updated = await Post.findByIdAndUpdate(
      post._id,
      hasLiked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
      { new: true, select: "likes" }
    );
    res.json({
      message: hasLiked ? "Post unliked" : "Post liked",
      totalLikes: updated.likes.length
    });
  } catch (error) { next(error); }
}

router.post("/:id/like", authenticate, toggleLike);
router.patch("/:id/like", authenticate, toggleLike);

export default router;

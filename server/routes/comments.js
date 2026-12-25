import { Router } from "express";
import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/posts/:postId/comments", async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId).select("_id");
    if (!post) return res.status(404).json({ message: "Post not found" });
    const comments = await Comment.find({ post: post._id }).populate("author", "name email avatar").sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) { next(error); }
});

router.post("/posts/:postId/comments", authenticate, async (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    if (!text) return res.status(400).json({ message: "Comment text is required" });
    const post = await Post.findById(req.params.postId).select("_id");
    if (!post) return res.status(404).json({ message: "Post not found" });
    const comment = await Comment.create({ post: post._id, author: req.user._id, text });
    res.status(201).json(comment);
  } catch (error) { next(error); }
});

router.delete("/comments/:id", authenticate, async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    if (String(comment.author) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({ message: "You cannot delete this comment" });
    }
    await comment.deleteOne();
    res.json({ message: "Comment deleted successfully" });
  } catch (error) { next(error); }
});

export default router;

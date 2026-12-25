import { Router } from "express";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

async function profileFor(user) {
  const postCount = await Post.countDocuments({ author: user._id });
  return { _id: user._id, name: user.name, email: user.email, avatar: user.avatar, postCount };
}

router.get("/me", authenticate, async (req, res, next) => {
  try { res.json(await profileFor(req.user)); }
  catch (error) { next(error); }
});

router.put("/me", authenticate, async (req, res, next) => {
  try {
    const { name, avatar, bio } = req.body || {};
    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({ message: "Name must be a non-empty string" });
    }
    if (avatar !== undefined && typeof avatar !== "string") {
      return res.status(400).json({ message: "Avatar must be a URL string" });
    }
    if (bio !== undefined && typeof bio !== "string") {
      return res.status(400).json({ message: "Bio must be a string" });
    }
    if (name !== undefined) req.user.name = name.trim();
    if (avatar !== undefined) req.user.avatar = avatar;
    if (bio !== undefined) req.user.bio = bio;
    await req.user.save();
    res.json({ _id: req.user._id, name: req.user.name, email: req.user.email, avatar: req.user.avatar });
  } catch (error) { next(error); }
});

router.get("/me/posts", authenticate, async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id }).populate("likes", "_id").sort({ createdAt: -1 });
    const postIds = posts.map(post => post._id);
    const comments = await Comment.find({ post: { $in: postIds } }).select("post");
    const counts = comments.reduce((result, comment) => {
      const key = String(comment.post);
      result[key] = (result[key] || 0) + 1;
      return result;
    }, {});
    res.json(posts.map(post => ({
      ...post.toObject(),
      comments: [],
      commentCount: counts[String(post._id)] || 0
    })));
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(await profileFor(user));
  } catch (error) { next(error); }
});

export default router;

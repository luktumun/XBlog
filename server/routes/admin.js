import { Router } from "express";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(authenticate, requireAdmin);

router.get("/dashboard", async (req, res, next) => {
  try {
    const [users, posts] = await Promise.all([User.countDocuments(), Post.countDocuments()]);
    res.json({ users, posts });
  } catch (error) { next(error); }
});

router.get("/posts", async (req, res, next) => {
  try {
    const posts = await Post.find().populate("author", "name email avatar").populate("likes", "_id").sort({ createdAt: -1 });
    res.json({ posts });
  } catch (error) { next(error); }
});

export default router;

import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { verifyFirebaseToken } from "../config/firebase.js";
import { authenticate } from "../middleware/auth.js";
import { publicUser, signToken } from "../utils/auth.js";

const router = Router();
const adminEmails = () => (process.env.ADMIN_EMAILS || "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: "Name, email, and password are required" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      ...(req.body.avatar ? { avatar: req.body.avatar } : {})
    });
    res.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.trim().toLowerCase() }).select("+password");
    if (!user || !user.password || !await bcrypt.compare(password || "", user.password)) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) { next(error); }
});

router.post("/google", async (req, res, next) => {
  try {
    if (!req.body.idToken) return res.status(400).json({ message: "Firebase ID token is required" });
    const identity = await verifyFirebaseToken(req.body.idToken);
    if (!identity.email) return res.status(400).json({ message: "Google account must provide an email address" });
    if (!identity.email_verified) return res.status(403).json({ message: "Verify your Google email address before signing in" });
    const email = identity.email.toLowerCase();
    const user = await User.findOneAndUpdate(
      { email },
      {
        $set: { name: identity.name || email.split("@")[0], googleId: identity.uid },
        $setOnInsert: { role: adminEmails().includes(email) ? "admin" : "user", avatar: identity.picture || "" }
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) { next(error); }
});

router.post("/google-login", async (req, res, next) => {
  try {
    const { name, email, avatar } = req.body;
    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "Name and email are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $setOnInsert: {
          name: name.trim(),
          email: normalizedEmail,
          ...(avatar ? { avatar } : {}),
          role: "user"
        }
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({
      user: { _id: user._id, name: user.name, email: user.email, avatar: user.avatar, role: user.role },
      token: signToken(user)
    });
  } catch (error) { next(error); }
});

router.get("/me", authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;

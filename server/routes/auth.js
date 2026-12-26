import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { verifyFirebaseToken } from "../config/firebase.js";
import { authenticate } from "../middleware/auth.js";
import { publicUser, signToken } from "../utils/auth.js";
import { createGoogleAuthTestIdentity, isGoogleAuthTestMockEnabled } from "../utils/googleTestAuth.js";

const router = Router();
const adminEmails = () => (process.env.ADMIN_EMAILS || "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, avatar } = req.body || {};
    if (typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "A valid email address is required" });
    }
    if (avatar !== undefined && typeof avatar !== "string") {
      return res.status(400).json({ message: "Avatar must be a URL string" });
    }
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      ...(avatar ? { avatar } : {})
    });
    res.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !user.password || !await bcrypt.compare(password || "", user.password)) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) { next(error); }
});

async function exchangeFirebaseToken(req, res, next) {
  try {
    const useTestMock = isGoogleAuthTestMockEnabled() && !req.body?.idToken;
    const identity = useTestMock
      ? createGoogleAuthTestIdentity(req.body)
      : null;
    if (useTestMock && !identity) {
      return res.status(400).json({ message: "Valid test user name, email, and avatar are required" });
    }
    if (!useTestMock && (typeof req.body?.idToken !== "string" || !req.body.idToken)) {
      return res.status(400).json({ message: "Firebase ID token is required" });
    }
    const verifiedIdentity = identity || await verifyFirebaseToken(req.body.idToken);
    if (!verifiedIdentity.email) return res.status(400).json({ message: "Google account must provide an email address" });
    if (!verifiedIdentity.email_verified) return res.status(403).json({ message: "Verify your Google email address before signing in" });
    const email = verifiedIdentity.email.toLowerCase();
    const isAdmin = !useTestMock && adminEmails().includes(email);
    const set = { name: verifiedIdentity.name || email.split("@")[0], googleId: verifiedIdentity.uid };
    if (useTestMock) set.role = "user";
    else if (isAdmin) set.role = "admin";
    const setOnInsert = { avatar: verifiedIdentity.picture || "" };
    if (!isAdmin && !useTestMock) { setOnInsert.role = "user"; }
    const user = await User.findOneAndUpdate(
      { email },
      {
        $set: set,
        $setOnInsert: setOnInsert
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ user: publicUser(user), token: signToken(user) });
  } catch (error) { next(error); }
}

router.post("/google", exchangeFirebaseToken);
router.post("/google-login", exchangeFirebaseToken);

router.get("/me", authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;

import { Router } from "express";
import multer from "multer";
import { authenticate } from "../middleware/auth.js";
import { uploadImage } from "../config/cloudinary.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      return callback(Object.assign(new Error("Only image files are allowed"), { status: 400 }));
    }
    callback(null, true);
  }
});

router.post("/", authenticate, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Image file is required" });
    const result = await uploadImage(req.file.buffer, "xblog");
    res.status(201).json({ url: result.secure_url });
  } catch (error) { next(error); }
});

export default router;

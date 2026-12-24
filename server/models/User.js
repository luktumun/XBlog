import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  avatar: { type: String, default: "https://res.cloudinary.com/egbsbzpl/image/upload/f_auto,q_auto/linkedin_full_photo" },
  bio: { type: String, maxlength: 300, default: "" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  googleId: { type: String, sparse: true }
}, { timestamps: true });

export default mongoose.model("User", userSchema);

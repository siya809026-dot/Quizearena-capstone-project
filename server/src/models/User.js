import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // User's name
    name: {
      type: String,
      required: [true, "Please enter your name"],
      trim: true,
      minlength: [2, "Name must contain at least 2 characters"]
    },

    // User's email
    email: {
      type: String,
      required: [true, "Please enter your email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address"
      ]
    },

    // User's password
    password: {
      type: String,
      required: [true, "Please enter your password"],
      select: false
    },

    // User's role
    role: {
      type: String,
      enum: ["HOST", "PLAYER"],
      default: "PLAYER"
    },

    // Hashed refresh token
    refreshTokenHash: {
      type: String,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;
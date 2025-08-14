import mongoose, { Schema } from "mongoose";

import dotenv from "dotenv";
dotenv.config();
mongoose.connect(process.env.MONGO_URI!);

export const JWT_PASSWORD = process.env.JWT_PASSWORD!;

const UserSchema = new Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
});

const ContentSchema = new Schema({
  title: { type: String, unique: true, required: true },
  link: { type: String, required: true },
  type: { type: String, enum: ["youtube", "twitter"], default: "youtube" },
  tags: [{ type: mongoose.Types.ObjectId, ref: "Tag" }],
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
});

const LinkSchema = new Schema({
  hash: { type: String, required: true },
  userId: {
    type: mongoose.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
});

export const UserModel = mongoose.model("User", UserSchema);
export const ContentModel = mongoose.model("Content", ContentSchema);
export const LinkModel = mongoose.model("Links", LinkSchema);

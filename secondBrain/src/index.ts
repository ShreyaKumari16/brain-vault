import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import { z } from "zod";
import dotenv from "dotenv";
dotenv.config();

import { UserModel, ContentModel, LinkModel, JWT_PASSWORD } from "./db";

import { userMiddleware } from "./middleware";
import { random } from "./utils";

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.post("/api/v1/signup", async (req, res) => {
  const schema = z.object({
    username: z.string(),
    password: z
      .string()
      .min(4)
      .max(13)
      .regex(/[A-Z]/, { message: "One uppercase required" }),
  });

  const parseData = schema.safeParse(req.body);
  if (!parseData.success)
    return res
      .status(400)
      .json({ message: "Incorrect format", error: parseData.error });

  const { username, password } = parseData.data;

  try {
    const existingUser = await UserModel.findOne({ username });
    if (existingUser)
      return res.status(409).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 5);
    await UserModel.create({ username, password: hashedPassword });

    res.status(201).json({ message: "Signed up successfully" });
  } catch {
    res.status(500).json({ message: "Error creating user" });
  }
});

app.post("/api/v1/signin", async (req, res) => {
  const schema = z.object({
    username: z.string(),
    password: z
      .string()
      .min(4)
      .max(13)
      .regex(/[A-Z]/, { message: "One uppercase required" }),
  });

  const parseData = schema.safeParse(req.body);
  if (!parseData.success)
    return res
      .status(400)
      .json({ message: "Incorrect format", error: parseData.error });

  const { username, password } = parseData.data;

  try {
    const user = await UserModel.findOne({ username });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, JWT_PASSWORD);
    res.json({ token, message: "Signed in" });
  } catch {
    res.status(500).json({ message: "Login error" });
  }
});

app.post("/api/v1/content", userMiddleware, async (req, res) => {
  console.log("Request body:", req.body);
  // @ts-ignore
  console.log("UserId from JWT:", req.userId);

  const { title, link, type } = req.body;

  if (!title || !link || !type) {
    console.log("Missing fields:", { title, link, type });
    return res
      .status(400)
      .json({ message: "Title, link, and type are required" });
  }

  if (!["youtube", "twitter"].includes(type)) {
    console.log("Invalid type:", type);
    return res
      .status(400)
      .json({ message: "Type must be 'youtube' or 'twitter'" });
  }

  try {
    // @ts-ignore
    const content = await ContentModel.create({
      title,
      link,
      type,
      userId: req.userId,
      tags: [],
    });
    console.log("Content created:", content);
    res.status(201).json({ message: "Content added successfully", content });
  } catch (err: any) {
    console.error("Error adding content:", err.message);
    res.status(500).json({ message: err.message || "Error adding content" });
  }
});

app.get("/api/v1/content", userMiddleware, async (req, res) => {
  try {
    const contents = await ContentModel.find({ userId: req.userId }).populate(
      "userId",
      "username"
    );
    res.json({ contents });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching content" });
  }
});

app.delete("/api/v1/content", userMiddleware, async (req, res) => {
  const { contentId } = req.body;
  await ContentModel.deleteOne({ _id: contentId, userId: req.userId });
  res.json({ message: "Content deleted" });
});

app.post("/api/v1/brain/share", userMiddleware, async (req, res) => {
  const { share } = req.body;

  if (share) {
    const existingLink = await LinkModel.findOne({ userId: req.userId });
    if (existingLink) return res.json({ hash: existingLink.hash });

    const hash = random(10);
    await LinkModel.create({ userId: req.userId, hash });
    return res.json({ hash });
  } else {
    await LinkModel.deleteOne({ userId: req.userId });
    return res.json({ message: "Removed link" });
  }
});

app.get("/api/v1/brain/:shareLink", async (req, res) => {
  const { shareLink } = req.params;

  const link = await LinkModel.findOne({ hash: shareLink });
  if (!link) return res.status(404).json({ message: "Link not found" });

  const user = await UserModel.findById(link.userId);
  if (!user) return res.status(404).json({ message: "User not found" });

  const content = await ContentModel.find({ userId: link.userId });
  res.json({ username: user.username, content });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);

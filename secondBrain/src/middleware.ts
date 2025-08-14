import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_PASSWORD } from "./db";

export const userMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;

  if (!header)
    return res.status(401).json({ message: "Authorization token missing" });

  try {
    const token = header.startsWith("Bearer ") ? header.split(" ")[1] : header;
    const decoded: any = jwt.verify(token, JWT_PASSWORD);

    if (!decoded?.id) return res.status(403).json({ message: "Invalid token" });

    // @ts-ignore
    req.userId = decoded.id;
    next();
  } catch (err) {
    console.error("JWT Error:", err);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

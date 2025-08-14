// types.d.ts
import express from "express";

declare global {
  namespace Express {
    interface Request {
      userId?: string; // or number if your ID is numeric
    }
  }
}

import { Request, Response, NextFunction } from "express";
import { verifyToken } from "./auth";

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ error: "No token provided" });

  const token = header.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }
  try {
    const payload = verifyToken(token);
    (req as any).auth = payload; // attach to req
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
};

import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export type JwtUser = {
  userId: number;
};

export type AuthedRequest = Request & { user?: JwtUser };

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;
  if (!token) return res.status(401).json({ error: "Unauthorized" });

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ error: "Server misconfigured" });
    const payload = jwt.verify(token, secret) as JwtUser;
    req.user = { userId: payload.userId };
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}


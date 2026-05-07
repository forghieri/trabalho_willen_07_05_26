"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function requireAuth(req, res, next) {
    const header = req.header("authorization");
    const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : undefined;
    if (!token)
        return res.status(401).json({ error: "Unauthorized" });
    try {
        const secret = process.env.JWT_SECRET;
        if (!secret)
            return res.status(500).json({ error: "Server misconfigured" });
        const payload = jsonwebtoken_1.default.verify(token, secret);
        req.user = { userId: payload.userId };
        next();
    }
    catch {
        return res.status(401).json({ error: "Unauthorized" });
    }
}

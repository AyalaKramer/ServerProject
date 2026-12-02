import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger";

export function userIdMiddleware(req: Request, res: Response, next: NextFunction) {
    const userId = req.header("X-User-Id");
    if (!userId) {
        logger.warn("Request rejected: missing X-User-Id header", { path: req.path });
        return res.status(401).json({ error: "Missing X-User-Id header" });
    }
    res.locals.userId = userId;
    next();
}
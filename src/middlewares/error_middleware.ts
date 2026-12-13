import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger";

export function errorMiddleware(err: any, req: Request, res: Response, next: NextFunction) {
    const status = err.statusCode ?? err.status ?? 500;

    logger.error("Error in request handling", {
        message: err.message,
        stack: err.stack,
        method: req.method,
        url: req.originalUrl,
        userId: req.userId,
        status
    });

    res.status(status).json({ error: status < 500 ? err.message : "Internal error. Check with our support team" });
}
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userIdMiddleware = userIdMiddleware;
const logger_1 = require("../utils/logger");
function userIdMiddleware(req, res, next) {
    const userId = req.header("X-User-Id");
    if (!userId) {
        logger_1.logger.warn("Request rejected: missing X-User-Id header", { path: req.path });
        return res.status(401).json({ error: "Missing X-User-Id header" });
    }
    req.userId = userId;
    next();
}
//# sourceMappingURL=user-id_middleware.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = errorMiddleware;
const logger_1 = require("../utils/logger");
function errorMiddleware(err, req, res, next) {
    const status = err.statusCode ?? err.status ?? 500;
    logger_1.logger.error("Error in request handling", {
        message: err.message,
        stack: err.stack,
        method: req.method,
        url: req.originalUrl,
        userId: req.userId,
        status
    });
    res.status(status).json({ error: status < 500 ? err.message : "Internal error. Check with our support team" });
}
//# sourceMappingURL=error_middleware.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
const errorMiddleware = (error, req, res, _next) => {
    const statusCode = error instanceof errors_1.AppError ? error.statusCode : 500;
    const message = error instanceof errors_1.AppError ? error.message : 'Internal server error';
    logger_1.logger.error('Request failed', {
        message: error.message,
        stack: error.stack,
        method: req.method,
        url: req.originalUrl,
        userId: req.userId,
        statusCode,
    });
    res.status(statusCode).json({ error: message });
};
exports.errorMiddleware = errorMiddleware;
//# sourceMappingURL=error_middleware.js.map
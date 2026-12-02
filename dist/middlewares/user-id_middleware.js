"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userIdMiddleware = void 0;
const errors_1 = require("../utils/errors");
const userIdMiddleware = (req, _res, next) => {
    const userId = req.header('X-User-Id')?.trim();
    if (!userId) {
        return next(new errors_1.UnauthorizedError('Missing X-User-Id header'));
    }
    req.userId = userId;
    next();
};
exports.userIdMiddleware = userIdMiddleware;
//# sourceMappingURL=user-id_middleware.js.map
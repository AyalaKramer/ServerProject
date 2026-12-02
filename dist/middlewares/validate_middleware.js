"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = void 0;
const errors_1 = require("../utils/errors");
const validateBody = (schema) => (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const details = result.error.issues
            .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
            .join(', ');
        return next(new errors_1.BadRequestError(`Invalid request body - ${details}`));
    }
    req.body = result.data;
    next();
};
exports.validateBody = validateBody;
//# sourceMappingURL=validate_middleware.js.map
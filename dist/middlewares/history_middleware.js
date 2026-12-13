"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.historyMiddleware = void 0;
const logger_1 = require("../utils/logger");
const historyMiddleware = (historyService, operationType) => (req, res, next) => {
    let document;
    const originalJson = res.json.bind(res);
    res.json = (body) => {
        document = body;
        return originalJson(body);
    };
    res.on("finish", async () => {
        if (res.statusCode >= 400 || !document)
            return;
        try {
            await historyService.AddOperation({
                user: req.userId,
                documentId: document.id,
                documentPath: document.path,
                documentAuthor: document.author,
                timestamp: new Date(),
                operationType
            });
        }
        catch (error) {
            logger_1.logger.error("Failed to record operation", { documentId: document.id, operationType, error: String(error) });
        }
    });
    next();
};
exports.historyMiddleware = historyMiddleware;
//# sourceMappingURL=history_middleware.js.map
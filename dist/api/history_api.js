"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const logger_1 = require("../utils/logger");
class historyApi {
    router = (0, express_1.Router)();
    historyService;
    constructor(historyService) {
        this.historyService = historyService;
        this.setRoutes();
    }
    setRoutes() {
        this.router.get("/", async (req, res) => {
            const history = await this.historyService.GetOperations(req.query);
            logger_1.logger.info("History retrieved", { page: history.page, pageSize: history.pageSize });
            res.status(200).json(history);
        });
        this.router.delete("/", async (_req, res) => {
            await this.historyService.ClearHistory();
            logger_1.logger.info("History cleared");
            res.status(204).end();
        });
    }
}
exports.default = historyApi;
//# sourceMappingURL=history_api.js.map
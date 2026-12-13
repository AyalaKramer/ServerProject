"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = __importDefault(require("config"));
const logger_1 = require("../utils/logger");
const FILTER_FIELDS = [
    "user",
    "documentId",
    "documentAuthor",
    "operationType"
];
class historyService {
    dal;
    constructor(history_dal) {
        this.dal = history_dal;
    }
    async AddOperation(operation) {
        await this.dal.InsertOperation(operation);
        logger_1.logger.info("Operation recorded", {
            documentId: operation.documentId,
            operationType: operation.operationType,
            userId: operation.user
        });
    }
    async GetOperations(query) {
        const filter = this.buildFilter(query);
        const { page, pageSize } = this.parsePaging(query);
        const [data, total] = await Promise.all([
            this.dal.FindOperations(filter, (page - 1) * pageSize, pageSize),
            this.dal.CountOperations(filter)
        ]);
        return { data, page, pageSize, total };
    }
    async ClearHistory() {
        await this.dal.DeleteAllOperations();
        logger_1.logger.info("History cleared successfully");
    }
    buildFilter(query) {
        const filter = {};
        for (const field of FILTER_FIELDS) {
            if (typeof query[field] === "string") {
                filter[field] = query[field];
            }
        }
        if (typeof query.pathPrefix === "string") {
            const escaped = query.pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.documentPath = { $regex: "^" + escaped };
        }
        if (!["CREATE", "UPDATE", "DELETE"].includes(filter.operationType)) {
            delete filter.operationType;
        }
        logger_1.logger.debug(`Filter built: ${JSON.stringify(filter)}`);
        return filter;
    }
    parsePaging(query) {
        const defaultPage = config_1.default.get("paging.defaultPage");
        const defaultPageSize = config_1.default.get("paging.defaultPageSize");
        const maxPageSize = config_1.default.get("paging.maxPageSize");
        let page = defaultPage;
        let pageSize = defaultPageSize;
        if (typeof query.page === "string") {
            page = parseInt(query.page, 10);
        }
        if (typeof query.pageSize === "string") {
            pageSize = parseInt(query.pageSize, 10);
        }
        if (isNaN(page) || page < 1) {
            logger_1.logger.warn(`Invalid page number: ${query.page}, using default: ${defaultPage}`);
            page = defaultPage;
        }
        if (isNaN(pageSize) || pageSize < 1) {
            logger_1.logger.warn(`Invalid page size: ${query.pageSize}, using default: ${defaultPageSize}`);
            pageSize = defaultPageSize;
        }
        return { page, pageSize: Math.min(pageSize, maxPageSize) };
    }
}
exports.default = historyService;
//# sourceMappingURL=history_service.js.map
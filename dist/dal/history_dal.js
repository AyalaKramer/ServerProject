"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.history_dal = void 0;
const config_1 = __importDefault(require("config"));
const logger_1 = require("../utils/logger");
const FILTER_FIELDS = [
    "user",
    "documentId",
    "documentAuthor",
    "operationType"
];
class history_dal {
    collection;
    constructor(db) {
        this.collection = db.collection(config_1.default.get("mongo.historyCollection"));
    }
    async GetOperations(query) {
        const filter = this.buildFilter(query);
        const { page, pageSize } = this.parsePaging(query);
        if (!filter) {
            logger_1.logger.warn("GetOperations called with empty filter, returning empty result");
            return { data: [], page, pageSize, total: 0 };
        }
        if (!page || !pageSize) {
            logger_1.logger.warn("GetOperations called with invalid paging parameters, returning empty result");
            return { data: [], page, pageSize, total: 0 };
        }
        const [data, total] = await Promise.all([
            this.collection
                .find(filter)
                .sort({ timestamp: -1 })
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .toArray(),
            this.collection.countDocuments(filter)
        ]);
        if (!data || !Array.isArray(data)) {
            logger_1.logger.warn("GetOperations returned invalid data, returning empty result");
            return { data: [], page, pageSize, total: 0 };
        }
        return { data, page, pageSize, total };
    }
    async ClearHistory() {
        await this.collection.deleteMany({});
        if (!this.collection) {
            logger_1.logger.warn("ClearHistory failed, collection is undefined");
        }
        logger_1.logger.info("History cleared successfully");
    }
    buildFilter(query) {
        const filter = {};
        for (const field of FILTER_FIELDS) {
            if (typeof query[field] === "string") {
                filter[field] = query[field];
            }
            if (typeof query.pathPrefix === "string") {
                filter.documentPath = { $regex: "^" + query.pathPrefix };
            }
            logger_1.logger.info(`Filter built: ${JSON.stringify(filter)}`);
        }
        return filter;
    }
    parsePaging(query) {
        // TODO: parseInt של page ו-pageSize
        // TODO: אם NaN או קטן מ-1, להחזיר ברירת מחדל מה-config
        // TODO: להגביל pageSize למקסימום מה-config
        return { page: 1, pageSize: 10 };
    }
}
exports.history_dal = history_dal;
//# sourceMappingURL=history_dal.js.map
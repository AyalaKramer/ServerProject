"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.history_dal = void 0;
const config_1 = __importDefault(require("config"));
class history_dal {
    collection;
    constructor(db) {
        this.collection = db.collection(config_1.default.get("mongo.historyCollection"));
    }
    async InsertOperation(operation) {
        await this.collection.insertOne(operation);
    }
    async FindOperations(filter, skip, limit) {
        return this.collection
            .find(filter, { projection: { _id: 0 } })
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit)
            .toArray();
    }
    async CountOperations(filter) {
        return this.collection.countDocuments(filter);
    }
    async DeleteAllOperations() {
        await this.collection.deleteMany({});
    }
}
exports.history_dal = history_dal;
//# sourceMappingURL=history_dal.js.map
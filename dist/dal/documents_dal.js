"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.documents_dal = void 0;
const config_1 = __importDefault(require("config"));
class documents_dal {
    collection;
    constructor(db) {
        this.collection = db.collection(config_1.default.get("mongo.documentsCollection"));
    }
    async insert(document) {
        const result = await this.collection.insertOne(document);
        return result.insertedId;
    }
    async find(filter, sort) {
        return this.collection
            .find(filter, { projection: { author: 1, path: 1, title: 1 } })
            .sort(sort)
            .toArray();
    }
    async findById(id) {
        return this.collection.findOne({ _id: id });
    }
    async updateById(id, fields) {
        return this.collection.findOneAndUpdate({ _id: id }, { $set: fields }, { returnDocument: "after" });
    }
    async deleteById(id) {
        return this.collection.findOneAndDelete({ _id: id });
    }
}
exports.documents_dal = documents_dal;
//# sourceMappingURL=documents_dal.js.map
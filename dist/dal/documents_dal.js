"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsDal = void 0;
const mongodb_1 = require("mongodb");
const config_1 = __importDefault(require("config"));
class DocumentsDal {
    collection;
    constructor(database) {
        this.collection = database.collection(config_1.default.get("db.documentsCollection"));
    }
    async create(document) {
        const result = await this.collection.insertOne(document);
        return this.toDetails(result.insertedId.toString(), document);
    }
    async findAll() {
        const documents = await this.collection
            .find({}, { projection: { author: 1, path: 1, title: 1 } })
            .toArray();
        return documents.map((document) => this.toDetails(document._id.toString(), document));
    }
    async findById(id) {
        if (!mongodb_1.ObjectId.isValid(id)) {
            return null;
        }
        const document = await this.collection.findOne({ _id: new mongodb_1.ObjectId(id) });
        if (!document) {
            return null;
        }
        return { ...document, id: document._id.toString() };
    }
    async updateLastUpdatedAt(id, lastUpdatedAt) {
        if (!mongodb_1.ObjectId.isValid(id)) {
            return null;
        }
        const updated = await this.collection.findOneAndUpdate({ _id: new mongodb_1.ObjectId(id) }, { $set: { lastUpdatedAt } }, { returnDocument: "after" });
        return updated
            ? this.toDetails(updated._id.toString(), updated)
            : null;
    }
    async deleteById(id) {
        if (!mongodb_1.ObjectId.isValid(id)) {
            return null;
        }
        const deleted = await this.collection.findOneAndDelete({
            _id: new mongodb_1.ObjectId(id)
        });
        return deleted
            ? this.toDetails(deleted._id.toString(), deleted)
            : null;
    }
    toDetails(id, document) {
        return {
            id,
            author: document.author,
            path: document.path,
            title: document.title
        };
    }
}
exports.DocumentsDal = DocumentsDal;
//# sourceMappingURL=documents_dal.js.map
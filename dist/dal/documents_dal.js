"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const errors_1 = require("../utils/errors");
const pdfkit_1 = __importDefault(require("pdfkit"));
class Documents_dal {
    collection;
    constructor(db) {
        this.collection = db.collection("documents");
    }
    async create_a_document(document) {
        await this.collection.insertOne(document);
        return {
            id: document.id,
            author: document.author,
            path: document.path,
            title: document.title,
        };
    }
    async get_all_documents(options = {}) {
        const filter = {};
        if (options.pathPrefix) {
            const prefix = options.pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.path = { $regex: `^${prefix}` };
        }
        if (options.author) {
            filter.author = options.author;
        }
        const allowedSortFields = {
            id: "id",
            author: "author",
            path: "path",
            title: "title",
            createdAt: "createdAt",
            lastUpdatedAt: "lastUpdatedAt",
            lastUpdatedBy: "lastUpdatedBy",
        };
        const descending = options.sortBy?.startsWith("-") ?? false;
        const requestedField = options.sortBy?.replace(/^-/, "");
        const sortField = requestedField
            ? allowedSortFields[requestedField]
            : undefined;
        const sort = sortField
            ? { [sortField]: descending ? -1 : 1 }
            : {};
        let cursor = this.collection.find(filter, {
            projection: { _id: 0, id: 1, author: 1, path: 1, title: 1 },
        });
        if (sortField) {
            cursor = cursor.sort(sort);
        }
        const documents = await cursor.toArray();
        return documents.map((document) => ({
            id: document.id,
            author: document.author,
            path: document.path,
            title: document.title,
        }));
    }
    async get_document_by_id(id) {
        const documents = await this.collection
            .find({ id }, { projection: { _id: 0 } })
            .toArray();
        if (documents.length === 0) {
            throw new errors_1.NotFoundError("Document not found");
        }
        return documents[0];
    }
    async update_document(id, document) {
        const result = await this.collection.updateOne({ id }, { $set: document });
        if (result.matchedCount === 0) {
            throw new errors_1.NotFoundError("Document not found");
        }
        return ({
            id: document.id,
            author: document.author,
            path: document.path,
            title: document.title,
        });
    }
    async delete_document(id) {
        const document = await this.get_document_by_id(id);
        await this.collection.deleteOne({ id });
        return {
            id: document.id,
            author: document.author,
            path: document.path,
            title: document.title,
        };
    }
    async download_document(id) {
        const document = await this.get_document_by_id(id);
        return new Promise((resolve, reject) => {
            const pdfDoc = new pdfkit_1.default();
            const buffers = [];
            pdfDoc.on("data", (chunk) => buffers.push(chunk));
            pdfDoc.on("end", () => resolve(Buffer.concat(buffers)));
            pdfDoc.on("error", reject);
            pdfDoc.fontSize(20).text(document.title);
            pdfDoc.moveDown();
            pdfDoc.fontSize(12).text(document.content);
            pdfDoc.end();
        });
    }
}
exports.default = Documents_dal;
//# sourceMappingURL=documents_dal.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongodb_1 = require("mongodb");
const pdfkit_1 = __importDefault(require("pdfkit"));
const logger_1 = require("../utils/logger");
const errors_1 = require("../utils/errors");
class documentsService {
    dal;
    constructor(dal) {
        this.dal = dal;
    }
    async CreateDocument(input, userId) {
        const now = new Date();
        const document = {
            ...input,
            author: userId,
            lastUpdatedBy: userId,
            createdAt: now,
            lastUpdatedAt: now,
        };
        const insertedId = await this.dal.insert(document);
        const documentId = insertedId.toString();
        logger_1.logger.info("Document created", { documentId });
        return {
            id: documentId,
            author: document.author,
            path: document.path,
            title: document.title,
        };
    }
    async GetAllDocuments(pathPrefix, sortBy, author) {
        const filter = {};
        if (typeof pathPrefix === "string") {
            const escaped = pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.path = { $regex: `^${escaped}` };
        }
        if (typeof author === "string") {
            filter.author = author;
        }
        const sort = {};
        if (typeof sortBy === "string") {
            const descending = sortBy.startsWith("-");
            const field = descending ? sortBy.substring(1) : sortBy;
            const allowed = ["id", "author", "path", "title", "createdAt", "lastUpdatedAt", "lastUpdatedBy"];
            if (allowed.includes(field)) {
                sort[field === "id" ? "_id" : field] = descending ? -1 : 1;
            }
        }
        const documents = await this.dal.find(filter, sort);
        const details = documents.map((doc) => this.toDetails(doc));
        logger_1.logger.info("Documents retrieved", { count: details.length });
        return details;
    }
    async GetDocumentByID(id) {
        const document = await this.dal.findById(new mongodb_1.ObjectId(id));
        if (!document) {
            logger_1.logger.warn("Document lookup failed", { documentId: id, reason: "Document not found" });
            throw new errors_1.NotFoundError("Document not found");
        }
        logger_1.logger.info("Document retrieved", { documentId: id });
        const { _id, ...rest } = document;
        return { ...rest, id: _id.toString() };
    }
    async UpdateDocument(id, input, userId) {
        const updated = await this.dal.updateById(new mongodb_1.ObjectId(id), {
            ...input,
            lastUpdatedAt: new Date(),
            lastUpdatedBy: userId,
        });
        if (!updated)
            throw new errors_1.NotFoundError("Document not found");
        return this.toDetails(updated);
    }
    async DeleteDocument(id) {
        const deleted = await this.dal.deleteById(new mongodb_1.ObjectId(id));
        if (!deleted) {
            logger_1.logger.warn("Document deletion failed", { documentId: id, reason: "Document not found" });
            throw new errors_1.NotFoundError("Document not found");
        }
        logger_1.logger.info("Document deleted", { documentId: id });
        return this.toDetails(deleted);
    }
    async DownloadDocument(id) {
        const document = await this.GetDocumentByID(id);
        return new Promise((resolve, reject) => {
            logger_1.logger.debug("Document PDF generation started", { documentId: id });
            const pdfDoc = new pdfkit_1.default();
            const buffers = [];
            pdfDoc.on("data", (chunk) => buffers.push(chunk));
            pdfDoc.on("end", () => {
                const buffer = Buffer.concat(buffers);
                logger_1.logger.info("Document PDF generated", { documentId: id, sizeBytes: buffer.length });
                resolve(buffer);
            });
            pdfDoc.on("error", (error) => {
                logger_1.logger.error("Document PDF generation failed", { documentId: id, error });
                reject(error);
            });
            pdfDoc.fontSize(20).text(document.title);
            pdfDoc.moveDown();
            pdfDoc.fontSize(12).text(document.content);
            pdfDoc.end();
        });
    }
    toDetails(doc) {
        return {
            id: doc._id.toString(),
            author: doc.author,
            path: doc.path,
            title: doc.title,
        };
    }
}
exports.default = documentsService;
//# sourceMappingURL=documents_service.js.map
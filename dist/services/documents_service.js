"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pdfkit_1 = __importDefault(require("pdfkit"));
const errors_1 = require("../utils/errors");
const logger_1 = require("../utils/logger");
class DocumentsService {
    documents;
    constructor(documents) {
        this.documents = documents;
    }
    async createDocument(input) {
        const now = new Date();
        const document = {
            ...input,
            createdAt: now,
            lastUpdatedAt: now
        };
        return this.documents.create(document);
    }
    async getAllDocuments() {
        return this.documents.findAll();
    }
    async getDocumentById(id) {
        const document = await this.documents.findById(id);
        if (!document) {
            throw new errors_1.NotFoundError("Document not found");
        }
        return document;
    }
    async updateDocument(id) {
        const updated = await this.documents.updateLastUpdatedAt(id, new Date());
        if (!updated) {
            throw new errors_1.NotFoundError("Document not found");
        }
        return updated;
    }
    async deleteDocument(id) {
        const deleted = await this.documents.deleteById(id);
        if (!deleted) {
            throw new errors_1.NotFoundError("Document not found");
        }
        return deleted;
    }
    async downloadDocument(id) {
        const document = await this.getDocumentById(id);
        return new Promise((resolve, reject) => {
            const pdf = new pdfkit_1.default();
            const chunks = [];
            pdf.on("data", (chunk) => chunks.push(chunk));
            pdf.on("end", () => {
                const buffer = Buffer.concat(chunks);
                logger_1.logger.info("Document PDF generated", {
                    documentId: id,
                    sizeBytes: buffer.length
                });
                resolve(buffer);
            });
            pdf.on("error", (error) => {
                logger_1.logger.error("Document PDF generation failed", {
                    documentId: id,
                    error
                });
                reject(error);
            });
            pdf.fontSize(20).text(document.title);
            pdf.moveDown();
            pdf.fontSize(12).text(document.content);
            pdf.end();
        });
    }
}
exports.default = DocumentsService;
//# sourceMappingURL=documents_service.js.map
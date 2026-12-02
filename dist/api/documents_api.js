"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const validate_middleware_1 = require("../middlewares/validate_middleware");
const logger_1 = require("../utils/logger");
class documentApi {
    router = (0, express_1.Router)();
    documentService;
    constructor(documentService) {
        this.documentService = documentService;
        this.setRoutes();
    }
    setRoutes() {
        this.router.post("/", validate_middleware_1.validateDocument, async (req, res) => {
            const document = req.body;
            const newDocument = await this.documentService.createDocument(document);
            logger_1.logger.info(`Document created with ID: ${newDocument.id}`);
            res.status(201).json(newDocument);
        });
        this.router.get("/", async (req, res) => {
            const documents = await this.documentService.getAllDocuments();
            res.status(200).json(documents);
        });
        this.router.get("/:id", validate_middleware_1.validateDocumentId, async (req, res) => {
            const id = req.params.id;
            const document = await this.documentService.getDocumentById(id);
            logger_1.logger.info(`Document retrieved with ID :${document.id}`);
            res.status(200).json(document);
        });
        this.router.put("/:id", validate_middleware_1.validateDocumentId, async (req, res) => {
            const id = req.params.id;
            const updatedDocument = await this.documentService.updateDocument(id);
            logger_1.logger.info(`Document updated with ID: ${updatedDocument.id}`);
            res.status(200).json(updatedDocument);
        });
        this.router.delete("/:id", validate_middleware_1.validateDocumentId, async (req, res) => {
            const id = req.params.id;
            await this.documentService.deleteDocument(id);
            logger_1.logger.info(`Document deleted with ID: ${id}`);
            res.status(204).end();
        });
        this.router.get("/:id/download", validate_middleware_1.validateDocumentId, async (req, res) => {
            const id = req.params.id;
            const documentBuffer = await this.documentService.downloadDocument(id);
            res.setHeader("Content-Disposition", `attachment; filename=document_${id}.pdf`);
            res.setHeader("Content-Type", "application/pdf");
            res.status(200).send(documentBuffer);
        });
    }
}
exports.default = documentApi;
//# sourceMappingURL=documents_api.js.map
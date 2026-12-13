"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const validate_middleware_1 = require("../middlewares/validate_middleware");
const logger_1 = require("../utils/logger");
const history_middleware_1 = require("../middlewares/history_middleware");
class documentApi {
    router = (0, express_1.Router)();
    documentService;
    historyService;
    constructor(documentService, historyService) {
        this.documentService = documentService;
        this.historyService = historyService;
        this.setRoutes();
    }
    setRoutes() {
        this.router.post("/", validate_middleware_1.validateDocument, (0, history_middleware_1.historyMiddleware)(this.historyService, "CREATE"), async (req, res) => {
            const document = req.body;
            const userId = req.userId;
            const newDocument = await this.documentService.CreateDocument(document, userId);
            logger_1.logger.info(`Document created with ID: ${newDocument.id}`);
            res.status(201).json(newDocument);
        });
        this.router.get("/", async (req, res) => {
            const { pathPrefix, sortBy, author } = req.query;
            const documents = await this.documentService.GetAllDocuments(pathPrefix, sortBy, author);
            logger_1.logger.info(`Documents retrieved, count: ${documents.length}`);
            res.status(200).json(documents);
        });
        this.router.get("/:id", validate_middleware_1.validateDocumentId, async (req, res) => {
            const id = req.params.id;
            const document = await this.documentService.GetDocumentByID(id);
            logger_1.logger.info(`Document retrieved with ID :${document.id}`);
            res.status(200).json(document);
        });
        this.router.put("/:id", validate_middleware_1.validateDocumentId, validate_middleware_1.validateDocument, (0, history_middleware_1.historyMiddleware)(this.historyService, "UPDATE"), async (req, res) => {
            const updated = await this.documentService.UpdateDocument(req.params.id, req.body, req.userId);
            res.status(200).json(updated);
        });
        this.router.delete("/:id", validate_middleware_1.validateDocumentId, (0, history_middleware_1.historyMiddleware)(this.historyService, "DELETE"), async (req, res) => {
            const id = req.params.id;
            const deleted = await this.documentService.DeleteDocument(id);
            logger_1.logger.info(`Document deleted with ID: ${id}`);
            res.status(200).json(deleted);
        });
        this.router.get("/:id/download", validate_middleware_1.validateDocumentId, async (req, res) => {
            const id = req.params.id;
            const documentBuffer = await this.documentService.DownloadDocument(id);
            logger_1.logger.info(`Document downloaded with ID: ${id}`);
            res.setHeader("Content-Disposition", `attachment; filename=document_${id}.pdf`);
            res.setHeader("Content-Type", "application/pdf");
            res.status(200).send(documentBuffer);
        });
    }
}
exports.default = documentApi;
//# sourceMappingURL=documents_api.js.map
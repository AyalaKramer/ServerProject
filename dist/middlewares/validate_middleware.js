"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDocument = validateDocument;
exports.validateDocumentId = validateDocumentId;
const mongodb_1 = require("mongodb");
const logger_1 = require("../utils/logger");
const ALLOWED_DOCUMENTS_FIELDS = ["path", "title", "content"];
function validate(document) {
    if (!document || typeof document != "object" || Array.isArray(document)) {
        return {
            valid: false,
            err: "document should be defined and a valid object"
        };
    }
    const body = document;
    if (!body.path || typeof body.path != "string") {
        return {
            valid: false,
            err: "document path should be defined and a valid string"
        };
    }
    if (!body.title || typeof body.title != "string") {
        return {
            valid: false,
            err: "document title should be defined and a valid string"
        };
    }
    if (!body.content || typeof body.content != "string") {
        return {
            valid: false,
            err: "document content should be defined and a valid string"
        };
    }
    if (Object.keys(body).find(field => !ALLOWED_DOCUMENTS_FIELDS.includes(field))) {
        return {
            valid: false,
            err: "document includes invalid field"
        };
    }
    return {
        valid: true
    };
}
function validateDocument(req, res, next) {
    const doc = req.body;
    const validationResult = validate(doc);
    if (!validationResult.valid) {
        logger_1.logger.warn(`Validation failed for document: ${validationResult.err}`);
        return res.status(400).json({ error: validationResult.err });
    }
    next();
}
function validateDocumentId(req, res, next) {
    const docId = req.params.id;
    if (!docId || typeof docId !== "string" || !mongodb_1.ObjectId.isValid(docId)) {
        logger_1.logger.warn(`Validation failed for document ID: ${docId}`);
        return res.status(400).json({ error: "Invalid document ID" });
    }
    next();
}
//# sourceMappingURL=validate_middleware.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class Documents_service {
    dal;
    constructor(documents_dal) {
        this.dal = documents_dal;
    }
    async createDocument(document) {
        return this.dal.create_a_document(document);
    }
    async getAllDocuments(options = {}) {
        return this.dal.get_all_documents(options);
    }
    async getDocumentById(id) {
        return this.dal.get_document_by_id(id);
    }
    async updateDocument(id, document) {
        return this.dal.update_document(id, document);
    }
    async deleteDocument(id) {
        return this.dal.delete_document(id);
    }
    async downloadDocument(id) {
        return this.dal.download_document(id);
    }
}
exports.default = Documents_service;
//# sourceMappingURL=documents_service.js.map
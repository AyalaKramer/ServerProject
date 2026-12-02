import Documents_dal from "../dal/documents_dal";
import type { Document, Document_Details, DocumentQueryOptions } from "../models/document";


export default class Documents_service{
    private dal :Documents_dal;

    constructor(documents_dal: Documents_dal){ 
        this.dal = documents_dal;
    }
public async createDocument(document: Document): Promise<Document_Details> {
    return this.dal.create_a_document(document);
}

public async getAllDocuments(options: DocumentQueryOptions = {}): Promise<Document_Details[]> {
  return this.dal.get_all_documents(options);
}

public async getDocumentById(id: string): Promise<Document> {
    return this.dal.get_document_by_id(id);
}

public async updateDocument(id: string, document: Document): Promise<Document_Details> {
    return this.dal.update_document(id, document);
}

public async deleteDocument(id:string):Promise<Document_Details>{
    return this.dal.delete_document(id);
}

public async downloadDocument(id: string): Promise<Buffer> {
    return this.dal.download_document(id);
}

}




import type { Db, Collection, Filter, Sort } from "mongodb";
import type { Document, Document_Details, DocumentQueryOptions } from "../models/document";
import { NotFoundError } from "../utils/errors";
import PDFDocument from "pdfkit";


export default class Documents_dal {
  private readonly collection: Collection<Document>;

  constructor(db: Db) {
    this.collection = db.collection<Document>("documents");
  }

  async create_a_document(document: Document): Promise<Document_Details> {
    await this.collection.insertOne(document);
    
    return {
      id: document.id,
      author: document.author,
      path: document.path,
      title: document.title,
    };
  }
async get_all_documents(options: DocumentQueryOptions = {}): Promise<Document_Details[]> {
  const filter: Filter<Document> = {};

  if (options.pathPrefix) {
    const prefix = options.pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.path = { $regex: `^${prefix}` };
  }

  if (options.author) {
    filter.author = options.author;
  }

  const allowedSortFields: Partial<Record<string, keyof Document>> = {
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
  const sortField = requestedField ? allowedSortFields[requestedField] : undefined;

  const sort: Sort = sortField ? { [sortField]: descending ? -1 : 1 } : {};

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

  public async get_document_by_id(id: string): Promise<Document> {
    const documents = await this.collection
      .find({ id }, { projection: { _id: 0 } })
      .toArray();

    if (documents.length === 0) {
      throw new NotFoundError("Document not found");
    }
    return documents[0];
  }

  public async update_document(id: string, document: Document): Promise<Document_Details> {
    const result = await this.collection.updateOne({ id }, { $set: document });

    if (result.matchedCount === 0) {
      throw new NotFoundError("Document not found");
    }

    return ({
        id: document.id,
        author: document.author,
        path: document.path,
        title: document.title,
    });
    }

    public async delete_document(id: string): Promise<Document_Details> {
    const document = await this.get_document_by_id(id);
    await this.collection.deleteOne({ id });
    return {
      id: document.id,
      author: document.author,
      path: document.path,
      title: document.title,
    };
  }

    public async download_document(id: string): Promise<Buffer> {
    const document = await this.get_document_by_id(id);

    return new Promise<Buffer>((resolve, reject) => {
        const pdfDoc = new PDFDocument();
        const buffers: Buffer[] = [];

        pdfDoc.on("data", (chunk: Buffer) => buffers.push(chunk));
        pdfDoc.on("end", () => resolve(Buffer.concat(buffers)));
        pdfDoc.on("error", reject);

        pdfDoc.fontSize(20).text(document.title);
        pdfDoc.moveDown();
        pdfDoc.fontSize(12).text(document.content);
        pdfDoc.end();
    });
    }
}
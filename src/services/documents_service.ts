import { ObjectId, Filter} from "mongodb";
import PDFDocument from "pdfkit";
import { documents_dal } from "../dal/documents_dal";
import { Document, DocumentCreateInput, DocumentDetails } from "../models/document";
import { logger } from "../utils/logger";
import { NotFoundError } from "../utils/errors";

export default class documentsService {
    private dal: documents_dal;

    constructor(dal: documents_dal) {
        this.dal = dal;
    }

    public async CreateDocument(input: Pick<Document, "path" | "title" | "content">, userId: string): Promise<DocumentDetails> {
        const now = new Date();
        const document: Document = {
            ...input,
            author: userId,
            lastUpdatedBy: userId,
            createdAt: now,
            lastUpdatedAt: now,
        };

        const insertedId = await this.dal.insert(document);
        const documentId = insertedId.toString();
        logger.info("Document created", { documentId });

        return {
            id: documentId,
            author: document.author,
            path: document.path,
            title: document.title,
        };
    }

    public async GetAllDocuments(pathPrefix?: string, sortBy?: string, author?: string): Promise<DocumentDetails[]> {
        const filter: Filter<Document> = {};

        if (typeof pathPrefix === "string") {
            const escaped = pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.path = { $regex: `^${escaped}` };
        }
        if (typeof author === "string") {
            filter.author = author;
        }

        const sort: Record<string, 1 | -1> = {};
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
        logger.info("Documents retrieved", { count: details.length });
        return details;
    }

    public async GetDocumentByID(id: string): Promise<Document> {
        const document = await this.dal.findById(new ObjectId(id));
        if (!document) {
            logger.warn("Document lookup failed", { documentId: id, reason: "Document not found" });
            throw new NotFoundError("Document not found");
        }
        logger.info("Document retrieved", { documentId: id });
        const { _id, ...rest } = document;
        return { ...rest, id: _id.toString() };
    }

    public async UpdateDocument(id: string, input: DocumentCreateInput, userId: string): Promise<DocumentDetails> {
        const updated = await this.dal.updateById(new ObjectId(id), {
            ...input,
            lastUpdatedAt: new Date(),
            lastUpdatedBy: userId,
        });
        if (!updated) throw new NotFoundError("Document not found");
        return this.toDetails(updated);
    }

    public async DeleteDocument(id: string): Promise<DocumentDetails> {
        const deleted = await this.dal.deleteById(new ObjectId(id));
        if (!deleted) {
            logger.warn("Document deletion failed", { documentId: id, reason: "Document not found" });
            throw new NotFoundError("Document not found");
        }

        logger.info("Document deleted", { documentId: id });
        return this.toDetails(deleted);
    }

    public async DownloadDocument(id: string): Promise<Buffer> {
        const document = await this.GetDocumentByID(id);

        return new Promise<Buffer>((resolve, reject) => {
            logger.debug("Document PDF generation started", { documentId: id });
            const pdfDoc = new PDFDocument();
            const buffers: Buffer[] = [];

            pdfDoc.on("data", (chunk: Buffer) => buffers.push(chunk));
            pdfDoc.on("end", () => {
                const buffer = Buffer.concat(buffers);
                logger.info("Document PDF generated", { documentId: id, sizeBytes: buffer.length });
                resolve(buffer);
            });
            pdfDoc.on("error", (error: Error) => {
                logger.error("Document PDF generation failed", { documentId: id, error });
                reject(error);
            });
            pdfDoc.fontSize(20).text(document.title);
            pdfDoc.moveDown();
            pdfDoc.fontSize(12).text(document.content);
            pdfDoc.end();
        });
    }

    private toDetails(doc: { _id: ObjectId } & Pick<Document, "author" | "path" | "title">): DocumentDetails {
        return {
            id: doc._id.toString(),
            author: doc.author,
            path: doc.path,
            title: doc.title,
        };
    }
}
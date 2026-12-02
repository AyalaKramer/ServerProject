import { Router, Request, Response } from "express";
import DocumentService from "../services/documents_service";
import type { DocumentCreateInput } from "../models/document";
import { validateDocument, validateDocumentId } from "../middlewares/validate_middleware";
import { logger } from "../utils/logger";


export default class documentApi {
    public router = Router();
    private documentService: DocumentService

    constructor(documentService: DocumentService) {
        this.documentService = documentService;
        this.setRoutes();
    }
    setRoutes() {

        this.router.post("/", validateDocument, async (req: Request, res: Response) => {
            const document = req.body as DocumentCreateInput;
            const userId = req.body.userId as string;
            const newDocument = await this.documentService.CreateDocument(document, userId);
            logger.info(`Document created with ID: ${newDocument.id}`);
            res.status(201).json(newDocument);
        });
        this.router.get("/", async (req: Request, res: Response) => {
            const { pathPrefix, sortBy, author } = req.query as Record<string, string | undefined>;
            const documents = await this.documentService.GetAllDocuments(pathPrefix, sortBy, author);
            logger.info(`Documents retrieved, count: ${documents.length}`);
            res.status(200).json(documents);
        });

        this.router.get("/:id", validateDocumentId, async (req: Request, res: Response) => {
            const id = req.params.id as string;
            const document = await this.documentService.GetDocumentByID(id);
            logger.info(`Document retrieved with ID :${document.id}`);
            res.status(200).json(document);

        });

        this.router.put("/:id", validateDocumentId, async (req: Request, res: Response) => {
            const id = req.params.id as string;
            const userId = req.body.userId as string;
            const updatedDocument = await this.documentService.UpdateDocument(id, userId);
            logger.info(`Document updated with ID: ${updatedDocument.id}`);
            res.status(200).json(updatedDocument);
        });

        this.router.delete("/:id", validateDocumentId, async (req: Request, res: Response) => {
            const id = req.params.id as string;
            const userId = req.body.userId as string;
            await this.documentService.DeleteDocument(id);
            logger.info(`Document deleted with ID: ${id}`);
            res.status(204).end();
        });

        this.router.get("/:id/download", validateDocumentId, async (req: Request, res: Response) => {
            const id = req.params.id as string;
            const documentBuffer = await this.documentService.DownloadDocument(id);
            logger.info(`Document downloaded with ID: ${id}`);
            res.setHeader("Content-Disposition", `attachment; filename=document_${id}.pdf`);
            res.setHeader("Content-Type", "application/pdf");
            res.status(200).send(documentBuffer);
        })

    }

}
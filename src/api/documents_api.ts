import type Documents_service from "../services/documents_service";
import { type Request, type Response, Router } from "express";
import { validateDocumentBody } from "../middlewares/validate_middleware";
import type { Document } from "../models/document";
import { randomUUID } from "node:crypto";
import { logger } from "../utils/logger";




export default class document_api{
    router = Router();
    private documents_Service: Documents_service;

        constructor(documentsService: Documents_service){
        this.documents_Service=documentsService;
    }
    setRoutes() {
      
      this.router.get("/", async (req: Request, res: Response) => {
          const documents = await this.documents_Service.getAllDocuments({
            pathPrefix: typeof req.query.pathPrefix === "string" ? req.query.pathPrefix : undefined,
            sortBy: typeof req.query.sortBy === "string" ? req.query.sortBy : undefined,
            author: typeof req.query.author === "string" ? req.query.author : undefined,
          });

          res.status(200).json(documents);
      });
      
      this.router.post("/",validateDocumentBody, async(req:Request,res:Response)=>{
          const body = req.body as Pick<Document, "path" | "title" | "content">;
          const now = new Date();
          
          const document: Document = {
          id: randomUUID(),
          author: req.userId,
          path: body.path,
          title: body.title,
          content: body.content,
          createdAt: now,
          lastUpdatedAt: now.toISOString(),
          lastUpdatedBy: req.userId,
        };

        const createdDocument=await this.documents_Service.createDocument(document);
        logger.info("Document created", {
        documentId: createdDocument.id,
        userId: req.userId,
        path: createdDocument.path,
        });
        res.status(201).json(createdDocument);
      });

      this.router.get("/:id",validateDocumentBody, async (req: Request, res: Response) => {
     
      });


 
    }
    

  }

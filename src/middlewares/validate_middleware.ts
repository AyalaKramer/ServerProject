import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { logger } from "../utils/logger";



const ALLOWED_DOCUMENTS_FIELDS=["path","title","content"];

function validate(document:unknown):{valid: boolean, err?: string}{
  if(!document||typeof document!="object"||Array.isArray(document)){
    return {
      valid:false,
      err:"document should be defined and a valid object"
    }
  }

  const body = document as Record<string, unknown>;

  if(!body.path||typeof body.path!="string"){
    return {
      valid:false,
      err:"document path should be defined and a valid string"
    }
  }

  if(!body.title||typeof body.title!="string"){
    return {
      valid:false,
      err:"document title should be defined and a valid string"
    }
  }

  if(!body.content||typeof body.content!="string"){
    return {
      valid:false,
      err:"document content should be defined and a valid string"
    }
  }

  if(Object.keys(body).find(field=> !ALLOWED_DOCUMENTS_FIELDS.includes(field))){
    return {
      valid: false,
      err: "document includes invalid field"
    }
  }
  return {
    valid:true
  }
}
export function validateDocument(req: Request, res: Response, next: NextFunction) {
    const doc: Document = req.body as Document;
    const validationResult = validate(doc);
    if (!validationResult.valid) {
        logger.warn(`Validation failed for document: ${validationResult.err}`);
        return res.status(400).json({ error: validationResult.err });
    }
    next();
}
export function validateDocumentId(req: Request, res: Response, next: NextFunction) {
    const docId = req.params.id as string;
    if (!docId || typeof docId !== "string" || !ObjectId.isValid(docId)) {
        logger.warn(`Validation failed for document ID: ${docId}`);
        return res.status(400).json({ error: "Invalid document ID" });
    }
    next();
}
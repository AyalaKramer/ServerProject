import type { RequestHandler } from "express";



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
export const validateDocumentBody: RequestHandler = (req, res, next) => {
  const result = validate(req.body);

  if (!result.valid) {
    return res.status(400).send(result.err);
  }

  next();
};
import { MongoClient, Db, Collection, Document as MongoDocument } from "mongodb";
import config from "config";
import { logger } from "../utils/logger";

export function getDocumentsCollection<T extends Document>() {
    return db.collection<T>("documents");
}
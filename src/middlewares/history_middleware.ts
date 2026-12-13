import type { NextFunction, Request, Response } from "express";
import type HistoryService from "../services/history_service";
import type { DocumentDetails } from "../models/document";
import type { OperationType } from "../models/history";
import { logger } from "../utils/logger";

export const historyMiddleware = (historyService: HistoryService, operationType: OperationType) =>
    (req: Request, res: Response, next: NextFunction) => {
        let document: DocumentDetails | undefined;
        const originalJson = res.json.bind(res);

        res.json = (body) => {
            document = body;
            return originalJson(body);
        };

        res.on("finish", async () => {
            if (res.statusCode >= 400 || !document) return;
            try {
                await historyService.AddOperation({
                    user: req.userId,
                    documentId: document.id,
                    documentPath: document.path,
                    documentAuthor: document.author,
                    timestamp: new Date(),
                    operationType
                });
            } catch (error) {
                logger.error("Failed to record operation", { documentId: document.id, operationType, error: String(error) });
            }
        });

        next();
    };
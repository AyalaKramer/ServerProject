import { Router, Request, Response } from "express";
import HistoryService from "../services/history_service";
import type { HistoryQuery } from "../models/history";
import { logger } from "../utils/logger";

export default class historyApi {
    public router = Router();
    private historyService: HistoryService;

    constructor(historyService: HistoryService) {
        this.historyService = historyService;
        this.setRoutes();
    }

    setRoutes() {
        this.router.get("/", async (req: Request, res: Response) => {
            const history = await this.historyService.GetOperations(req.query as HistoryQuery);
            logger.info("History retrieved", { page: history.page, pageSize: history.pageSize });
            res.status(200).json(history);
        });

        this.router.delete("/", async (_req: Request, res: Response) => {
            await this.historyService.ClearHistory();
            logger.info("History cleared");
            res.status(204).end();
        });
    }
}
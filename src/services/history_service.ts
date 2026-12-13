import config from "config";
import { Filter } from "mongodb";
import { history_dal } from "../dal/history_dal";
import { HistoryQuery, Operation, PaginatedOperations } from "../models/history";
import { logger } from "../utils/logger";

const FILTER_FIELDS: readonly (keyof HistoryQuery)[] = [
    "user",
    "documentId",
    "documentAuthor",
    "operationType"
];

export default class historyService {

    private dal: history_dal;

    constructor(history_dal: history_dal) {
        this.dal = history_dal;
    }
    public async AddOperation(operation: Operation): Promise<void> {
        await this.dal.InsertOperation(operation);
        logger.info("Operation recorded", {
            documentId: operation.documentId,
            operationType: operation.operationType,
            userId: operation.user
        });
    }

    public async GetOperations(query: HistoryQuery): Promise<PaginatedOperations> {
        const filter = this.buildFilter(query);
        const { page, pageSize } = this.parsePaging(query);

        const [data, total] = await Promise.all([
            this.dal.FindOperations(filter, (page - 1) * pageSize, pageSize),
            this.dal.CountOperations(filter)
        ]);
        return { data, page, pageSize, total };
    }

    public async ClearHistory(): Promise<void> {
        await this.dal.DeleteAllOperations();
        logger.info("History cleared successfully");
    }

    private buildFilter(query: HistoryQuery): Filter<Operation> {
        const filter: Filter<Operation> = {};
        for (const field of FILTER_FIELDS) {
            if (typeof query[field] === "string") {
                filter[field] = query[field];
            }
        }
        if (typeof query.pathPrefix === "string") {
            const escaped = query.pathPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.documentPath = { $regex: "^" + escaped };
        }
        if (!["CREATE", "UPDATE", "DELETE"].includes(filter.operationType as string)) {
            delete filter.operationType;
        }
        logger.debug(`Filter built: ${JSON.stringify(filter)}`);

        return filter;
    }

    private parsePaging(query: HistoryQuery): { page: number; pageSize: number } {
        const defaultPage = config.get<number>("paging.defaultPage");
        const defaultPageSize = config.get<number>("paging.defaultPageSize");
        const maxPageSize = config.get<number>("paging.maxPageSize");
        let page = defaultPage;
        let pageSize = defaultPageSize;
        if (typeof query.page === "string") {
            page = parseInt(query.page, 10);
        }
        if (typeof query.pageSize === "string") {
            pageSize = parseInt(query.pageSize, 10);
        }
        if (isNaN(page) || page < 1) {
            logger.warn(`Invalid page number: ${query.page}, using default: ${defaultPage}`);
            page = defaultPage;
        }
        if (isNaN(pageSize) || pageSize < 1) {
            logger.warn(`Invalid page size: ${query.pageSize}, using default: ${defaultPageSize}`);
            pageSize = defaultPageSize;
        }
        return { page, pageSize: Math.min(pageSize, maxPageSize) };
    }
}
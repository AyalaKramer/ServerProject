import { Collection, Db, Filter } from "mongodb";
import config from "config";
import { HistoryQuery, Operation, PaginatedOperations } from "../types/history.types";
import { logger } from "../utils/logger";


const FILTER_FIELDS: readonly (keyof HistoryQuery)[] = [
    "user",
    "documentId",
    "documentAuthor",
    "operationType"
];

export class history_dal {

    private collection: Collection<Operation>;

    constructor(db: Db) {
        this.collection = db.collection<Operation>(config.get<string>("mongo.historyCollection"));
    }

    public async GetOperations(query: HistoryQuery): Promise<PaginatedOperations> {
        const filter = this.buildFilter(query);
        const { page, pageSize } = this.parsePaging(query);
        if (!filter) {
            logger.warn("GetOperations called with empty filter, returning empty result");
            return { data: [], page, pageSize, total: 0 };
        }
        if (!page || !pageSize) {
            logger.warn("GetOperations called with invalid paging parameters, returning empty result");
            return { data: [], page, pageSize, total: 0 };
        }

        const [data, total] = await Promise.all([
            this.collection
                .find(filter)
                .sort({ timestamp: -1 })
                .skip((page - 1) * pageSize)
                .limit(pageSize)
                .toArray(),
            this.collection.countDocuments(filter)
        ]);
        if (!data || !Array.isArray(data)) {
            logger.warn("GetOperations returned invalid data, returning empty result");
            return { data: [], page, pageSize, total: 0 };
        }
        return { data, page, pageSize, total };
    }

    public async ClearHistory(): Promise<void> {
        await this.collection.deleteMany({});
        if (!this.collection) {
            logger.warn("ClearHistory failed, collection is undefined");
        }
        logger.info("History cleared successfully");
    }

    private buildFilter(query: HistoryQuery): Filter<Operation> {
        const filter: Filter<Operation> = {};
        for (const field of FILTER_FIELDS) {
            if (typeof query[field] === "string") {
                filter[field] = query[field];
            }
            if (typeof query.pathPrefix === "string") {
                filter.documentPath = { $regex: "^" + query.pathPrefix };
            }
            logger.info(`Filter built: ${JSON.stringify(filter)}`);
        }
        return filter;
    }

    private parsePaging(query: HistoryQuery): { page: number; pageSize: number } {
        // TODO: parseInt של page ו-pageSize
        // TODO: אם NaN או קטן מ-1, להחזיר ברירת מחדל מה-config
        // TODO: להגביל pageSize למקסימום מה-config
        return { page: 1, pageSize: 10 };
    }
}
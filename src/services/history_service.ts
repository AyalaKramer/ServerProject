import { history_dal } from "../dal/history_dal";
import { HistoryQuery, Operation, PaginatedOperations } from "../types/history.types";


export default class historyService {

    private dal: history_dal;

    constructor(history_dal: history_dal) {
        this.dal = history_dal;
    }
    public async GetOperations(query: HistoryQuery): Promise<PaginatedOperations> {
        return this.dal.GetOperations(query);
    }

    public async ClearHistory(): Promise<void> {
        return this.dal.ClearHistory();
    }
}
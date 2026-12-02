"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class historyService {
    dal;
    constructor(history_dal) {
        this.dal = history_dal;
    }
    async GetOperations(query) {
        return this.dal.GetOperations(query);
    }
    async ClearHistory() {
        return this.dal.ClearHistory();
    }
}
exports.default = historyService;
//# sourceMappingURL=history_service.js.map
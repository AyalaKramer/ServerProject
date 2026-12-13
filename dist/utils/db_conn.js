"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongodb_1 = require("mongodb");
class DbConn {
    client;
    constructor(url) {
        this.client = new mongodb_1.MongoClient(url);
    }
    async init() {
        await this.client.connect();
    }
    getDb(dbName) {
        return this.client.db(dbName);
    }
}
exports.default = DbConn;
//# sourceMappingURL=db_conn.js.map
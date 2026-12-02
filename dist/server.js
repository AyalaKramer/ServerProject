"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const config_1 = __importDefault(require("config"));
const mongodb_1 = require("mongodb");
const app_1 = require("./app");
const logger_1 = require("./utils/logger");
const start = async () => {
    const port = config_1.default.get('server.port');
    const uri = config_1.default.get('db.uri');
    const dbName = config_1.default.get('db.name');
    const client = new mongodb_1.MongoClient(uri);
    await client.connect();
    const database = client.db(dbName);
    logger_1.logger.info('Connected to MongoDB', { dbName });
    (0, app_1.createApp)(database).listen(port, () => {
        logger_1.logger.info('Server started', { port });
    });
};
start().catch((error) => {
    logger_1.logger.error('Failed to start server', { message: error.message, stack: error.stack });
    process.exit(1);
});
//# sourceMappingURL=server.js.map
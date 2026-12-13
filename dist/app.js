"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const config_1 = __importDefault(require("config"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const express_1 = __importDefault(require("express"));
const db_conn_1 = __importDefault(require("./utils/db_conn"));
const documents_dal_1 = require("./dal/documents_dal");
const history_dal_1 = require("./dal/history_dal");
const documents_service_1 = __importDefault(require("./services/documents_service"));
const history_service_1 = __importDefault(require("./services/history_service"));
const documents_api_1 = __importDefault(require("./api/documents_api"));
const history_api_1 = __importDefault(require("./api/history_api"));
const user_id_middleware_1 = require("./middlewares/user-id_middleware");
const error_middleware_1 = require("./middlewares/error_middleware");
const logger_1 = require("./utils/logger");
const HOST = config_1.default.get('server.host');
const PORT = config_1.default.get('server.port');
class App {
    dbConn;
    app = (0, express_1.default)();
    async run() {
        try {
            this.dbConn = new db_conn_1.default(config_1.default.get('mongo.uri'));
            await this.dbConn.init();
            const db = this.dbConn.getDb(config_1.default.get('mongo.dbName'));
            const documentsDal = new documents_dal_1.documents_dal(db);
            const historyDal = new history_dal_1.history_dal(db);
            const documentsService = new documents_service_1.default(documentsDal);
            const historyService = new history_service_1.default(historyDal);
            const documentsApi = new documents_api_1.default(documentsService, historyService);
            const historyRoutes = new history_api_1.default(historyService);
            this.app.use((0, cors_1.default)());
            this.app.use((0, morgan_1.default)('tiny', {
                stream: {
                    write: (message) => logger_1.logger.info(message.trim())
                }
            }));
            this.app.use(express_1.default.json());
            this.app.use(user_id_middleware_1.userIdMiddleware);
            this.app.use('/api/documents', documentsApi.router);
            this.app.use('/api/history', historyRoutes.router);
            this.app.use((_req, res) => {
                res.status(404).json({ error: "Route not found" });
            });
            this.app.use(error_middleware_1.errorMiddleware);
            this.app.listen(PORT, HOST, () => {
                console.log(`Listening on: http://${HOST}:${PORT}`);
            });
        }
        catch (err) {
            logger_1.logger.error("Server can't run", err);
            process.exit(1);
        }
    }
}
exports.default = App;
//# sourceMappingURL=app.js.map
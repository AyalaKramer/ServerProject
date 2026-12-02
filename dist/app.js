"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const user_id_middleware_1 = require("./middlewares/user-id_middleware");
const error_middleware_1 = require("./middlewares/error_middleware");
const documents_api_1 = __importDefault(require("./api/documents_api"));
const documents_dal_1 = require("./dal/documents_dal");
const documents_service_1 = __importDefault(require("./services/documents_service"));
const createApp = (database) => {
    const app = (0, express_1.default)();
    app.locals.database = database;
    app.use(express_1.default.json());
    app.use(user_id_middleware_1.userIdMiddleware);
    const documentsRepository = new documents_dal_1.DocumentsDal(database);
    const documentsService = new documents_service_1.default(documentsRepository);
    app.use('/documents', new documents_api_1.default(documentsService).router);
    app.use(error_middleware_1.errorMiddleware);
    return app;
};
exports.createApp = createApp;
//# sourceMappingURL=app.js.map
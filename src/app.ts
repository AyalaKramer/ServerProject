import 'dotenv/config';
import config from 'config';
import cors from 'cors';
import morgan from 'morgan';
import express from 'express';
import DbConn from './utils/db_conn';
import { documents_dal } from './dal/documents_dal';
import { history_dal } from './dal/history_dal';
import DocumentService from './services/documents_service';
import HistoryService from './services/history_service';
import documentApi from './api/documents_api';
import historyApi from './api/history_api';
import { userIdMiddleware } from './middlewares/user-id_middleware';
import { errorMiddleware } from './middlewares/error_middleware';
import { logger } from './utils/logger';

const HOST = config.get<string>('server.host');
const PORT = config.get<number>('server.port');

export default class App {
    private dbConn?: DbConn;
    private app = express();

    async run() {
        try {
            this.dbConn = new DbConn(config.get<string>('mongo.uri'));
            await this.dbConn.init();
            const db = this.dbConn.getDb(config.get<string>('mongo.dbName'));

            const documentsDal = new documents_dal(db);
            const historyDal = new history_dal(db);
            const documentsService = new DocumentService(documentsDal);
            const historyService = new HistoryService(historyDal);
            const documentsApi = new documentApi(documentsService, historyService);
            const historyRoutes = new historyApi(historyService);

            this.app.use(cors());
            this.app.use(morgan('tiny', {
                stream: {
                    write: (message: string) => logger.info(message.trim())
                }
            }));
            this.app.use(express.json());
            this.app.use(userIdMiddleware);
            this.app.use('/api/documents', documentsApi.router);
            this.app.use('/api/history', historyRoutes.router);

            this.app.use((_req, res) => {
                res.status(404).json({ error: "Route not found" });
            });

            this.app.use(errorMiddleware);

            this.app.listen(PORT, HOST, () => {
                console.log(`Listening on: http://${HOST}:${PORT}`);
            });
        } catch (err: any) {
            logger.error("Server can't run", err);
            process.exit(1);
        }
    }
}
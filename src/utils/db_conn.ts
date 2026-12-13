import { MongoClient, Db } from 'mongodb';

export default class DbConn {
    private client: MongoClient;

    constructor(url: string) {
        this.client = new MongoClient(url);
    }

    async init(): Promise<void> {
        await this.client.connect();
    }

    getDb(dbName: string): Db {
        return this.client.db(dbName);
    }
}
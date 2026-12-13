import { Collection, Db, Filter } from "mongodb";
import config from "config";
import { Operation } from "../models/history";

export class history_dal {

    private collection: Collection<Operation>;

    constructor(db: Db) {
        this.collection = db.collection<Operation>(config.get<string>("mongo.historyCollection"));
    }
    public async InsertOperation(operation: Operation): Promise<void> {
        await this.collection.insertOne(operation);
    }

    public async FindOperations(filter: Filter<Operation>, skip: number, limit: number): Promise<Operation[]> {
        return this.collection
            .find(filter, { projection: { _id: 0 } }) 
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit)
            .toArray();
    }

    public async CountOperations(filter: Filter<Operation>): Promise<number> {
        return this.collection.countDocuments(filter);
    }

    public async DeleteAllOperations(): Promise<void> {
        await this.collection.deleteMany({});
    }
}

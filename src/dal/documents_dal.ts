import { Document } from "../models/document";
import { ObjectId, Collection, Db, Filter, WithId } from "mongodb";
import config from "config";

export class documents_dal {
private collection: Collection<Document>;

constructor(db: Db) {
    this.collection = db.collection<Document>(config.get<string>("mongo.documentsCollection"));
}
    public async insert(document: Document): Promise<ObjectId> {
        const result = await this.collection.insertOne(document);
        return result.insertedId;
    }

    public async find(
        filter: Filter<Document>,
        sort: Record<string, 1 | -1>
    ): Promise<WithId<Document>[]> {
        return this.collection
            .find(filter, { projection: { author: 1, path: 1, title: 1 } })
            .sort(sort)
            .toArray();
    }

    public async findById(id: ObjectId): Promise<WithId<Document> | null> {
        return this.collection.findOne({ _id: id });
    }

    public async updateById(
        id: ObjectId,
        fields: Partial<Document>
    ): Promise<WithId<Document> | null> {
        return this.collection.findOneAndUpdate(
            { _id: id },
            { $set: fields },
            { returnDocument: "after" }
        );
    }

    public async deleteById(id: ObjectId): Promise<WithId<Document> | null> {
        return this.collection.findOneAndDelete({ _id: id });
    }
}
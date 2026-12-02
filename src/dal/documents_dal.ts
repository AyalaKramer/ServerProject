import { ObjectId, Collection, Filter, Sort, WithId } from "mongodb";
import { getDocumentsCollection } from "../types/mongo";
import { Document } from "../models/document";

export class documents_dal {
    private getCollection(): Collection<Document> {
        return getDocumentsCollection<Document>();
    }

    public async insert(document: Document): Promise<ObjectId> {
        const result = await this.getCollection().insertOne(document);
        return result.insertedId;
    }

    public async find(
        filter: Filter<Document>,
        sort: Record<string, 1 | -1>
    ): Promise<WithId<Document>[]> {
        return this.getCollection()
            .find(filter, { projection: { author: 1, path: 1, title: 1 } })
            .sort(sort)
            .toArray();
    }

    public async findById(id: ObjectId): Promise<WithId<Document> | null> {
        return this.getCollection().findOne({ _id: id });
    }

    public async updateById(
        id: ObjectId,
        fields: Partial<Document>
    ): Promise<WithId<Document> | null> {
        return this.getCollection().findOneAndUpdate(
            { _id: id },
            { $set: fields },
            { returnDocument: "after" }
        );
    }

    public async deleteById(id: ObjectId): Promise<WithId<Document> | null> {
        return this.getCollection().findOneAndDelete({ _id: id });
    }
}
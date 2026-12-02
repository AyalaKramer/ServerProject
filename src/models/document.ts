export interface Document {
    id?: string;
    author: string;
    path: string;
    title: string;
    content: string;
    createdAt: Date;
    lastUpdatedAt: Date;
    lastUpdatedBy: string;
}

export type DocumentCreateInput = Pick<Document, "path" | "title" | "content">;

export interface DocumentDetails {
    id: string;
    author: string;
    path: string;
    title: string;
} 
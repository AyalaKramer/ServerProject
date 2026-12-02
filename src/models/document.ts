export interface Document {
    id: string,
    author: string,
    path: string,
    title: string,
    content: string,
    createdAt: Date,
    lastUpdatedAt: string,
    lastUpdatedBy: string
}

export interface Document_Details {
    id: string,
    author: string,
    path: string,
    title: string
}

export interface DocumentQueryOptions {
  pathPrefix?: string;
  sortBy?: string;
  author?: string;
}

export const OPERATION_TYPES = ["CREATE", "UPDATE", "DELETE"] as const;
export type OperationType = (typeof OPERATION_TYPES)[number];

export interface Operation {
    user: string;
    documentId: string;
    documentPath: string;
    documentAuthor: string;
    timestamp: Date;
    operationType: OperationType;
}

export interface HistoryQuery {
    pathPrefix?: string;
    user?: string;
    documentId?: string;
    documentAuthor?: string;
    operationType?: string;
    page?: string;
    pageSize?: string;
}

export interface PaginatedOperations {
    data: Operation[];
    page: number;
    pageSize: number;
    total: number;
}



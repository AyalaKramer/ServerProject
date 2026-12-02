"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDocumentsRouter = void 0;
const express_1 = require("express");
const createDocumentsRouter = (service) => {
    const router = (0, express_1.Router)();
    constructor(postsService, PostsService);
    {
        this.postService = postsService;
    }
    router.get("/", async (req, res, next) => {
        try {
            const documents = await service.getAllDocuments({
                pathPrefix: typeof req.query.pathPrefix === "string"
                    ? req.query.pathPrefix
                    : undefined,
                sortBy: typeof req.query.sortBy === "string"
                    ? req.query.sortBy
                    : undefined,
                author: typeof req.query.author === "string"
                    ? req.query.author
                    : undefined,
            });
            res.status(200).json(documents);
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createDocumentsRouter = createDocumentsRouter;
//# sourceMappingURL=documents_api.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const config_1 = __importDefault(require("config"));
const { combine, timestamp, errors, json } = winston_1.default.format;
exports.logger = winston_1.default.createLogger({
    level: config_1.default.get("logger.level"),
    format: combine(errors({ stack: true }), timestamp(), json()),
    transports: [new winston_1.default.transports.Console()],
});
//# sourceMappingURL=logger.js.map
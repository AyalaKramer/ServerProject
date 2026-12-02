import winston from "winston";
import config from "config";

const { combine, timestamp, errors, json } = winston.format;

export const logger = winston.createLogger({
    level: config.get<string>("logger.level"),
    format: combine(
        errors({ stack: true }),
        timestamp(),
        json()
    ),
    transports: [new winston.transports.Console()],
});
import winston from "winston";

const logger = winston.createLogger({
    // Log levels
    level: "info",
    // Log format
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    // Where to save logs
    transports: [
        // Display logs in terminal
        new winston.transports.Console(),
        // Save all logs into application.log
        new winston.transports.File({
            filename: "logs/application.log"
        }),

        // Save errors separately
        new winston.transports.File({
            filename: "logs/error.log",
            level: "error"
        })
    ]
});

export default logger;

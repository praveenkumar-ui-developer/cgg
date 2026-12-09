import logger from "../config/logger.js";

const auditLogger = (req, res, next) => {

    // Capture the response when it finishes
    res.on("finish", () => {

        logger.info("API Activity", {
            userId: req.user?.id || "Guest",
            method: req.method,
            endpoint: req.originalUrl,
            statusCode: res.statusCode,
            time: new Date().toLocaleDateString()

        });

    });
    next();
};

export default auditLogger;



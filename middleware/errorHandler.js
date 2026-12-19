
const logEvents = require("../utils/logEvents");

const errorHandler = async (err, req, res, next) => {
    const statusCode = err.status || err.statusCode || 500;
    const isServerError = statusCode >= 500;

    if (isServerError) {
        try {
            await logEvents(`SERVER ERROR: ${err.stack || err.message}`);
        } catch (logErr) {
            console.error("Failed to write error log:", logErr);
        }
    }

    res.status(statusCode).json({
        message: isServerError
            ? "Internal Server Error"
            : err.message
    });
};

module.exports = errorHandler;

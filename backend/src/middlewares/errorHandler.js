/**
 * Global Error Handler Middleware
 * Normalizes all uncaught errors to a consistent JSON format.
 */
const errorHandler = (err, req, res, next) => {
    console.error(`[Error] ${err.message}`, err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        error: {
            message,
            statusCode,
            // Only send stack trace in non-production environments
            ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
        }
    });
};

module.exports = { errorHandler };

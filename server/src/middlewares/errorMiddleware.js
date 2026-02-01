// Custom Error Class
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

// Global Error Handling Middleware
const errorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // Mongoose Bad ObjectId
    if (err.name === 'CastError') {
        err.statusCode = 400;
        err.message = `Invalid ${err.path}: ${err.value}`;
    }

    // Mongoose Duplicate Key
    if (err.code === 11000) {
        err.statusCode = 400;
        const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
        err.message = `Duplicate field value: ${value}. Please use another value!`;
    }

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {
        err.statusCode = 400;
        const errors = Object.values(err.errors).map(el => el.message);
        err.message = `Invalid input data. ${errors.join('. ')}`;
    }

    if (process.env.NODE_ENV === 'development') {
        res.status(err.statusCode).json({
            status: err.status,
            error: err,
            message: err.message,
            stack: err.stack,
        });
    } else {
        // Production: Don't leak stack traces
        if (err.isOperational || err.statusCode === 400) { // Allow 400s to show message
            res.status(err.statusCode).json({
                status: err.status,
                message: err.message,
            });
        } else {
            // Programming or other unknown error: don't leak details
            console.error('ERROR 💥', err);
            res.status(500).json({
                status: 'error',
                message: 'Something went very wrong!',
            });
        }
    }
};

module.exports = {
    AppError,
    errorHandler,
};

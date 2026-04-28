const errorHandler = (err, req, res, next) => {
    console.error('❌ Ошибка API:', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        body: req.body,
        params: req.params
    });

    const statusCode = err.statusCode || 500;
    const message = process.env.NODE_ENV === 'production'
        ? 'Внутренняя ошибка сервера'
        : err.message;

    res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

const notFoundHandler = (req, res, next) => {
    res.status(404).json({
        success: false,
        error: `Маршрут ${req.originalUrl} не найден`
    });
};

export { errorHandler, notFoundHandler };
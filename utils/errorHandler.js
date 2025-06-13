// Utility functions for error handling

export function handleError(res, err, message) {
    console.error(`${message}:`, err);
    res.status(500).json({
        error: message,
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
}

export function handleNotFound(res, message) {
    res.status(404).json({
        error: 'Not found',
        message: message
    });
}

export function handleBadRequest(res, message) {
    res.status(400).json({
        error: message
    });
}
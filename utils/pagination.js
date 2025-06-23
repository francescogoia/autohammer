// Utility functions for pagination

export function buildPagination(page, limit, totalCount = 0) {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
    const skip = (pageNum - 1) * limitNum;
    const totalPages = Math.ceil(totalCount / limitNum);
    
    return {
        pageNum,
        limitNum,
        skip,
        pagination: {
            current_page: pageNum,
            total_pages: totalPages,
            total_items: totalCount,
            items_per_page: limitNum,
            has_next: pageNum < totalPages,
            has_prev: pageNum > 1
        }
    };
}

export function createEmptyResponse(query, pagination) {
    return {
        cards: [],
        pagination: {
            current_page: pagination.pageNum,
            total_pages: 0,
            total_items: 0,
            items_per_page: pagination.limitNum,
            has_next: false,
            has_prev: false
        },
        filters_applied: { ...query }
    };
}
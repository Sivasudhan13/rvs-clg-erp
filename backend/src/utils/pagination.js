/**
 * Extract pagination params from request query string.
 * @param {Object} query - req.query
 * @returns {{ skip: number, limit: number, page: number }}
 */
export function getPagination(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { skip, limit, page };
}

/**
 * Build a standard paginated response envelope.
 * @param {Array} data
 * @param {number} total - total document count
 * @param {number} page - current page
 * @param {number} limit - page size
 */
export function paginatedResponse(data, total, page, limit) {
  const totalPages = Math.ceil(total / limit);
  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

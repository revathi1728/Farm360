/**
 * Helper to automatically scope database queries by the tenant (farmId) context.
 * For SUPER_ADMIN users, queries can see all farms or be filtered by query parameters.
 * For MAIN_FARMER and EMPLOYEE users, queries are strictly locked to their farm workspace.
 * 
 * @param {Object} req - The Express request object containing user context.
 * @param {Object} queryObj - Optional starting query filter object.
 * @returns {Object} The query filter object scoped by farmId.
 */
export const getTenantQuery = (req, queryObj = {}) => {
  if (req.user.role === 'SUPER_ADMIN') {
    if (req.query.farmId) {
      queryObj.farmId = req.query.farmId;
    }
    return queryObj;
  }
  queryObj.farmId = req.user.farmId;
  return queryObj;
};

import ActivityLog from '../models/ActivityLog.js';

/**
 * Helper to record activity logs in the database.
 * @param {string} userId - The ID of the user performing the action
 * @param {string} action - The action title (e.g. "Create Loan")
 * @param {string} details - Detailed description
 * @param {Object} [req] - Express request object to extract IP address
 */
const logActivity = async (userId, action, details, req) => {
  try {
    let ipAddress = 'system';
    if (req) {
      ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    }

    let farmId = undefined;
    if (req && req.user && req.user.farmId) {
      farmId = req.user.farmId;
    }

    await ActivityLog.create({
      farmId,
      user: userId,
      action,
      details,
      ipAddress
    });
  } catch (error) {
    console.error(`Activity logging failed: ${error.message}`);
  }
};

export default logActivity;

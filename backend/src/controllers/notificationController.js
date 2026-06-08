import Notification from '../models/Notification.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Get all notifications (sorted by unread and date)
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);

    const notifications = await Notification.find(query)
      .sort({ isRead: 1, createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ ...query, isRead: false });

    res.status(200).json({
      success: true,
      unreadCount,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const notification = await Notification.findOne(query);
    if (!notification) {
      return res.status(404).json({
        success: false,
        error: 'Notification not found'
      });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
export const markAllAsRead = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { isRead: false });
    await Notification.updateMany(query, { isRead: true });

    res.status(200).json({
      success: true,
      data: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

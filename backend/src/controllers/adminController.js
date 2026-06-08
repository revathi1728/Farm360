import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import logActivity from '../utils/activityLogger.js';
import { checkDueLoansAndAlert } from '../services/cron.js';

// @desc    Get all users (Admin Only)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (Admin Only)
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!role || !['admin', 'staff'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid role (admin or staff)'
      });
    }

    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'You cannot change your own admin role privileges'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.role = role;
    await user.save();

    await logActivity(
      req.user._id,
      'Change User Role',
      `Promoted/Demoted user ${user.email} to role: ${role}`,
      req
    );

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user status (Active/Inactive) (Admin Only)
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
export const toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'You cannot deactivate your own admin profile'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    await logActivity(
      req.user._id,
      'Toggle User Status',
      `Toggled status of user ${user.email} to active=${user.isActive}`,
      req
    );

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system audit activity logs (Admin Only)
// @route   GET /api/admin/logs
// @access  Private/Admin
export const getActivityLogs = async (req, res, next) => {
  try {
    const { action, userId, page = 1, limit = 20 } = req.query;
    const query = {};

    if (action) query.action = action;
    if (userId) query.user = userId;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await ActivityLog.countDocuments(query);

    const logs = await ActivityLog.find(query)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: logs.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually trigger loan due scan (Admin Only)
// @route   POST /api/admin/trigger-scan
// @access  Private/Admin
export const triggerManualScan = async (req, res, next) => {
  try {
    await checkDueLoansAndAlert();

    await logActivity(
      req.user._id,
      'Manual Scan Trigger',
      'Triggered check on loan dues and WhatsApp warnings manually',
      req
    );

    res.status(200).json({
      success: true,
      message: 'Daily cron loan check scan executed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

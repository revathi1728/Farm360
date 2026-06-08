import User from '../models/User.js';
import Farm from '../models/Farm.js';
import logActivity from '../utils/activityLogger.js';
import crypto from 'crypto';

// @desc    Register a new Main Farmer and Farm
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      farmName,
      ownerName,
      phone,
      village,
      district,
      state,
      acresOwned,
      subscriptionPlan
    } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already registered with this email address'
      });
    }

    // Check if farm already exists with the same phone
    const farmExists = await Farm.findOne({ phone });
    if (farmExists) {
      return res.status(400).json({
        success: false,
        error: 'A farm with this contact phone number is already registered'
      });
    }

    // Create Farm first
    const farm = await Farm.create({
      farmName,
      ownerName,
      phone,
      village,
      district,
      state,
      acresOwned,
      subscriptionPlan: subscriptionPlan || 'basic'
    });

    // Create User (MAIN_FARMER)
    const user = await User.create({
      name,
      email,
      password,
      role: 'MAIN_FARMER',
      farmId: farm._id
    });

    const token = user.getSignedJwtToken();

    await logActivity(user._id, 'Register', `Farm owner registered. Farm: ${farm.farmName}`, req);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        farmId: user.farmId
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new employee within the farm workspace
// @route   POST /api/auth/register-employee
// @access  Private (MAIN_FARMER or SUPER_ADMIN)
export const registerEmployee = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const farmId = req.user.role === 'SUPER_ADMIN' ? (req.body.farmId || req.query.farmId) : req.user.farmId;

    if (!farmId) {
      return res.status(400).json({
        success: false,
        error: 'farmId is required to register an employee'
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already registered with this email address'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'EMPLOYEE',
      farmId
    });

    await logActivity(req.user._id, 'Register Employee', `Created employee user: ${email} for farm: ${farmId}`, req);

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        farmId: user.farmId
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Your account has been deactivated'
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save();

    // Create token
    const token = user.getSignedJwtToken();

    await logActivity(user._id, 'Login', 'User successfully logged in', req);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        farmId: user.farmId
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        farmId: req.user.farmId,
        lastLogin: req.user.lastLogin,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'There is no user with that email'
      });
    }

    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    console.log(`[PASS RESET] Reset Token for ${user.email}: ${resetToken}`);

    res.status(200).json({
      success: true,
      data: 'Password reset token generated',
      token: resetToken
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired password reset token'
      });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    await logActivity(user._id, 'Reset Password', 'User successfully reset their password via token', req);

    res.status(200).json({
      success: true,
      data: 'Password updated successfully. You can now login.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/updatedetails
// @access  Private
export const updateDetails = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const fieldsToUpdate = {};
    if (name) fieldsToUpdate.name = name;
    if (email) {
      if (email !== req.user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
          return res.status(400).json({
            success: false,
            error: 'Email is already in use by another account'
          });
        }
      }
      fieldsToUpdate.email = email;
    }

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    await logActivity(user._id, 'Update Profile', `User profile updated (Name/Email)`, req);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        farmId: user.farmId
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/updatepassword
// @access  Private
export const updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return res.status(401).json({
        success: false,
        error: 'Current password entered is incorrect'
      });
    }

    user.password = req.body.newPassword;
    await user.save();

    await logActivity(user._id, 'Update Password', 'User changed their password', req);

    res.status(200).json({
      success: true,
      data: 'Password updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

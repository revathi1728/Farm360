import Farm from '../models/Farm.js';
import logActivity from '../utils/activityLogger.js';

// @desc    Get all farm workspaces
// @route   GET /api/farms
// @access  Private (SUPER_ADMIN only)
export const getFarms = async (req, res, next) => {
  try {
    const farms = await Farm.find({});
    res.status(200).json({
      success: true,
      count: farms.length,
      data: farms
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single farm workspace details
// @route   GET /api/farms/:id
// @access  Private (SUPER_ADMIN only)
export const getFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({
        success: false,
        error: 'Farm workspace not found'
      });
    }

    res.status(200).json({
      success: true,
      data: farm
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new farm workspace configuration
// @route   POST /api/farms
// @access  Private (SUPER_ADMIN only)
export const createFarm = async (req, res, next) => {
  try {
    const { farmName, ownerName, phone, village, district, state, acresOwned, subscriptionPlan } = req.body;

    const farmExists = await Farm.findOne({ phone });
    if (farmExists) {
      return res.status(400).json({
        success: false,
        error: 'A farm with this contact phone number already exists'
      });
    }

    const farm = await Farm.create({
      farmName,
      ownerName,
      phone,
      village,
      district,
      state,
      acresOwned: acresOwned || 0,
      subscriptionPlan: subscriptionPlan || 'basic'
    });

    await logActivity(req.user._id, 'Create Farm Workspace', `Created new farm workspace: ${farmName}`, req);

    res.status(201).json({
      success: true,
      data: farm
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update farm workspace configuration
// @route   PUT /api/farms/:id
// @access  Private (SUPER_ADMIN only)
export const updateFarm = async (req, res, next) => {
  try {
    let farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({
        success: false,
        error: 'Farm workspace not found'
      });
    }

    const { phone } = req.body;
    if (phone && phone !== farm.phone) {
      const farmExists = await Farm.findOne({ phone });
      if (farmExists) {
        return res.status(400).json({
          success: false,
          error: 'A farm with this contact phone number already exists'
        });
      }
    }

    farm = await Farm.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await logActivity(req.user._id, 'Update Farm Workspace', `Updated farm workspace ID: ${farm._id}`, req);

    res.status(200).json({
      success: true,
      data: farm
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete farm workspace (deactivates or deletes)
// @route   DELETE /api/farms/:id
// @access  Private (SUPER_ADMIN only)
export const deleteFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return res.status(404).json({
        success: false,
        error: 'Farm workspace not found'
      });
    }

    await farm.deleteOne();

    await logActivity(req.user._id, 'Delete Farm Workspace', `Deleted farm workspace ID: ${req.params.id}`, req);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

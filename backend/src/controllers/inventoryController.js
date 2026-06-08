import Inventory from '../models/Inventory.js';
import logActivity from '../utils/activityLogger.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Get all inventory items (tenant scoped)
// @route   GET /api/inventory
// @access  Private
export const getInventoryItems = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);
    const items = await Inventory.find(query);
    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock items and count alerts (tenant scoped)
// @route   GET /api/inventory/alerts
// @access  Private
export const getLowStockAlerts = async (req, res, next) => {
  try {
    const tenantQuery = getTenantQuery(req);
    
    // Find items where stockQuantity <= lowStockThreshold
    const lowStockItems = await Inventory.find({
      ...tenantQuery,
      $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] }
    });

    res.status(200).json({
      success: true,
      alertsCount: lowStockItems.length,
      data: lowStockItems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single inventory item
// @route   GET /api/inventory/:id
// @access  Private
export const getInventoryItem = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const item = await Inventory.findOne(query);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new inventory item
// @route   POST /api/inventory
// @access  Private
export const createInventoryItem = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId) {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm to create inventory items'
      });
    }

    const { itemName, category, stockQuantity, unit, lowStockThreshold, notes } = req.body;

    const item = await Inventory.create({
      farmId,
      itemName,
      category,
      stockQuantity,
      unit,
      lowStockThreshold: lowStockThreshold || 5,
      notes
    });

    await logActivity(req.user._id, 'Create Inventory Item', `Added item to inventory: ${itemName} (${stockQuantity} ${unit})`, req);

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private
export const updateInventoryItem = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    let item = await Inventory.findOne(query);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    item = await Inventory.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await logActivity(req.user._id, 'Update Inventory Item', `Updated inventory item: ${item.itemName}`, req);

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private
export const deleteInventoryItem = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const item = await Inventory.findOne(query);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Inventory item not found'
      });
    }

    await item.deleteOne();

    await logActivity(req.user._id, 'Delete Inventory Item', `Deleted inventory item ID: ${req.params.id}`, req);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

import CropTrade from '../models/CropTrade.js';
import Customer from '../models/Customer.js';
import logActivity from '../utils/activityLogger.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Record a new crop trade (purchase or sale)
// @route   POST /api/crops
// @access  Private
export const recordTrade = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId && req.user.role !== 'SUPER_ADMIN') {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm workspace'
      });
    }

    const { customerId, type, cropName, quantity, pricePerUnit, dealerName, dealerContact, date, notes } = req.body;

    let tenantFarmId = farmId;

    if (customerId) {
      const customerQuery = getTenantQuery(req, { _id: customerId });
      const customer = await Customer.findOne(customerQuery);
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }
      tenantFarmId = customer.farmId;
    }

    const trade = await CropTrade.create({
      farmId: tenantFarmId,
      customerId: customerId || null,
      type,
      cropName,
      quantity,
      pricePerUnit,
      dealerName,
      dealerContact,
      date: date || new Date(),
      notes,
      createdBy: req.user._id
    });

    await logActivity(
      req.user._id,
      'Record Crop Trade',
      `Recorded crop ${type}: ${quantity} units of ${cropName} with dealer ${dealerName} at price ₹${pricePerUnit}/unit`,
      req
    );

    res.status(201).json({
      success: true,
      data: trade
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get crop trade history (with filters, pagination)
// @route   GET /api/crops
// @access  Private
export const getTrades = async (req, res, next) => {
  try {
    const { type, cropName, dealerName, customerId, page = 1, limit = 10 } = req.query;
    
    const query = getTenantQuery(req);

    if (type) query.type = type;
    if (cropName) query.cropName = cropName;
    if (customerId) query.customerId = customerId;
    if (dealerName) query.dealerName = { $regex: dealerName, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await CropTrade.countDocuments(query);

    const trades = await CropTrade.find(query)
      .populate('customerId', 'name phone')
      .populate('createdBy', 'name')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: trades.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: trades
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unique dealer list (directory)
// @route   GET /api/crops/dealers
// @access  Private
export const getDealerDirectory = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);

    const dealers = await CropTrade.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $toLower: '$dealerName' },
          name: { $first: '$dealerName' },
          contact: { $first: '$dealerContact' },
          totalTrades: { $sum: 1 },
          lastTradeDate: { $max: '$date' }
        }
      },
      { $sort: { name: 1 } }
    ]);

    res.status(200).json({
      success: true,
      count: dealers.length,
      data: dealers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get crop trading profit and quantity analytics
// @route   GET /api/crops/analytics
// @access  Private
export const getCropAnalytics = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);

    const stats = await CropTrade.aggregate([
      { $match: query },
      {
        $group: {
          _id: { cropName: '$cropName', type: '$type' },
          totalValue: { $sum: '$totalPrice' },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    const crops = ['Cotton', 'Chilli', 'Maize', 'Paddy', 'Groundnut', 'Turmeric'];
    const analyticsMap = {};

    crops.forEach((crop) => {
      analyticsMap[crop] = {
        cropName: crop,
        purchaseQuantity: 0,
        purchaseValue: 0,
        saleQuantity: 0,
        saleValue: 0,
        netProfit: 0
      };
    });

    stats.forEach((item) => {
      const cropName = item._id.cropName;
      const type = item._id.type;

      if (analyticsMap[cropName]) {
        if (type === 'purchase') {
          analyticsMap[cropName].purchaseQuantity = item.totalQuantity;
          analyticsMap[cropName].purchaseValue = item.totalValue;
        } else if (type === 'sale') {
          analyticsMap[cropName].saleQuantity = item.totalQuantity;
          analyticsMap[cropName].saleValue = item.totalValue;
        }
      }
    });

    const analytics = Object.values(analyticsMap).map((cropInfo) => {
      cropInfo.netProfit = Math.round((cropInfo.saleValue - cropInfo.purchaseValue) * 100) / 100;
      return cropInfo;
    });

    const summary = analytics.reduce(
      (acc, curr) => {
        acc.totalPurchases += curr.purchaseValue;
        acc.totalSales += curr.saleValue;
        acc.totalProfit += curr.netProfit;
        return acc;
      },
      { totalPurchases: 0, totalSales: 0, totalProfit: 0 }
    );

    res.status(200).json({
      success: true,
      summary: {
        totalPurchases: Math.round(summary.totalPurchases * 100) / 100,
        totalSales: Math.round(summary.totalSales * 100) / 100,
        totalProfit: Math.round(summary.totalProfit * 100) / 100
      },
      data: analytics
    });
  } catch (error) {
    next(error);
  }
};

import Ledger from '../models/Ledger.js';
import Payment from '../models/Payment.js';
import Customer from '../models/Customer.js';
import logActivity from '../utils/activityLogger.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Get all ledger logs (tenant scoped)
// @route   GET /api/ledger
// @access  Private
export const getLedgerLogs = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);
    
    // Support filtering by customerId
    if (req.query.customerId) {
      query.customerId = req.query.customerId;
    }
    
    const logs = await Ledger.find(query).populate('customerId').sort({ date: -1 });
    
    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer outstanding balance statistics
// @route   GET /api/ledger/balance/:customerId
// @access  Private
export const getCustomerBalance = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId && req.user.role !== 'SUPER_ADMIN') {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm workspace'
      });
    }

    const { customerId } = req.params;
    
    // Validate customer existence within tenant workspace
    const customerQuery = getTenantQuery(req, { _id: customerId });
    const customer = await Customer.findOne(customerQuery);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const tenantFarmId = customer.farmId;

    // Calculate debits & credits
    const debits = await Ledger.aggregate([
      { $match: { customerId: customer._id, farmId: tenantFarmId, type: 'Debit' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const credits = await Ledger.aggregate([
      { $match: { customerId: customer._id, farmId: tenantFarmId, type: 'Credit' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalDebits = debits[0]?.total || 0;
    const totalCredits = credits[0]?.total || 0;
    const outstandingBalance = Math.round((totalDebits - totalCredits) * 100) / 100;

    res.status(200).json({
      success: true,
      data: {
        customerId: customer._id,
        customerName: customer.name,
        totalDebits,
        totalCredits,
        outstandingBalance
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log a customer payment (creates a Credit in Ledger)
// @route   POST /api/ledger/payments
// @access  Private
export const logPayment = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId) {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm workspace'
      });
    }

    const { customerId, amount, paymentDate, paymentMethod, notes } = req.body;

    // Ensure customer belongs to tenant
    const customer = await Customer.findOne({ _id: customerId, farmId });
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found in this farm workspace'
      });
    }

    const date = paymentDate || new Date();

    // Create payment entry
    const payment = await Payment.create({
      farmId,
      customerId,
      amount,
      paymentDate: date,
      paymentMethod,
      notes
    });

    // Create credit ledger entry
    const ledger = await Ledger.create({
      farmId,
      customerId,
      type: 'Credit',
      amount,
      date,
      reason: `Payment: ${paymentMethod}`,
      refType: 'payment',
      refId: payment._id
    });

    await logActivity(req.user._id, 'Log Payment', `Collected payment of ${amount} via ${paymentMethod} from ${customer.name}`, req);

    res.status(201).json({
      success: true,
      data: {
        payment,
        ledger
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payment collections
// @route   GET /api/ledger/payments
// @access  Private
export const getPayments = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);
    
    if (req.query.customerId) {
      query.customerId = req.query.customerId;
    }

    const payments = await Payment.find(query).populate('customerId').sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

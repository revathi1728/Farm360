import Loan from '../models/Loan.js';
import Customer from '../models/Customer.js';
import Ledger from '../models/Ledger.js';
import logActivity from '../utils/activityLogger.js';
import Notification from '../models/Notification.js';
import { sendLoanDueReminder } from '../services/whatsapp.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

/**
 * Helper to calculate current interest and balance details for a loan.
 * Simple Interest = P * R * T / 100 (where T is years elapsed)
 */
export const getLoanCalculations = (loan, targetDate = new Date()) => {
  const principal = loan.principalAmount;
  const rate = loan.interestRate || 0;
  const start = new Date(loan.startDate);
  
  const msDiff = Math.max(0, targetDate.getTime() - start.getTime());
  const daysDiff = msDiff / (1000 * 60 * 60 * 24);
  const yearsDiff = daysDiff / 365;

  let calculatedInterest = 0;
  if (loan.interestType === 'Flat') {
    calculatedInterest = loan.flatInterestAmount || 0;
  } else {
    calculatedInterest = Math.round(principal * (rate / 100) * yearsDiff * 100) / 100;
  }
  
  const totalAmountDue = Math.round((principal + calculatedInterest) * 100) / 100;
  
  const totalPaid = Math.round(
    loan.payments.reduce((sum, p) => sum + p.amount, 0) * 100
  ) / 100;

  const remainingBalance = Math.round((totalAmountDue - totalPaid) * 100) / 100;

  return {
    daysElapsed: Math.round(daysDiff),
    interestAccrued: calculatedInterest,
    totalAmountDue,
    totalPaid,
    remainingBalance: Math.max(0, remainingBalance)
  };
};

// @desc    Create new loan
// @route   POST /api/loans
// @access  Private
export const createLoan = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId && req.user.role !== 'SUPER_ADMIN') {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm workspace'
      });
    }

    const { customerId, principalAmount, interestType, interestRate, flatInterestAmount, startDate, dueDate, notes } = req.body;

    const customerQuery = getTenantQuery(req, { _id: customerId });
    const customer = await Customer.findOne(customerQuery);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const tenantFarmId = customer.farmId;

    const loan = await Loan.create({
      farmId: tenantFarmId,
      customerId,
      principalAmount,
      interestType: interestType || 'Percentage',
      interestRate: interestType === 'Flat' ? 0 : (interestRate || 0),
      flatInterestAmount: interestType === 'Flat' ? (flatInterestAmount || 0) : 0,
      startDate,
      dueDate,
      notes,
      createdBy: req.user._id
    });

    // Create a corresponding Debit entry in Ledger for the Loan Principal
    await Ledger.create({
      farmId: tenantFarmId,
      customerId,
      type: 'Debit',
      amount: principalAmount,
      date: startDate,
      reason: `Loan Principal: ID ${loan._id}`,
      refType: 'loan',
      refId: loan._id
    });

    await logActivity(
      req.user._id,
      'Create Loan',
      `Granted loan of amount ${principalAmount} to customer ${customer.name}`,
      req
    );

    res.status(201).json({
      success: true,
      data: loan
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all loans (with filtering and calculation details)
// @route   GET /api/loans
// @access  Private
export const getLoans = async (req, res, next) => {
  try {
    const { customerId, status, page = 1, limit = 10 } = req.query;

    const query = getTenantQuery(req);
    if (customerId) query.customerId = customerId;
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Loan.countDocuments(query);

    const loans = await Loan.find(query)
      .populate('customerId', 'name phone village')
      .populate('createdBy', 'name')
      .sort({ startDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const calculatedLoans = loans.map((loan) => {
      const calcs = getLoanCalculations(loan);
      return {
        ...loan.toObject(),
        calculations: calcs
      };
    });

    res.status(200).json({
      success: true,
      count: calculatedLoans.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: calculatedLoans
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single loan details (including interest breakdown)
// @route   GET /api/loans/:id
// @access  Private
export const getLoan = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const loan = await Loan.findOne(query)
      .populate('customerId', 'name phone village address')
      .populate('createdBy', 'name');

    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Loan record not found'
      });
    }

    const calculations = getLoanCalculations(loan);

    res.status(200).json({
      success: true,
      data: {
        ...loan.toObject(),
        calculations
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update loan parameters
// @route   PUT /api/loans/:id
// @access  Private
export const updateLoan = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    let loan = await Loan.findOne(query);
    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Loan record not found'
      });
    }

    const { principalAmount, interestType, interestRate, flatInterestAmount, startDate, dueDate, status, notes } = req.body;

    const updates = {};
    if (principalAmount !== undefined) updates.principalAmount = principalAmount;
    if (interestType !== undefined) {
      updates.interestType = interestType;
      if (interestType === 'Flat') {
        updates.interestRate = 0;
        if (flatInterestAmount !== undefined) {
          updates.flatInterestAmount = flatInterestAmount;
        }
      } else {
        updates.flatInterestAmount = 0;
        if (interestRate !== undefined) {
          updates.interestRate = interestRate;
        }
      }
    } else {
      if (interestRate !== undefined) updates.interestRate = interestRate;
      if (flatInterestAmount !== undefined) updates.flatInterestAmount = flatInterestAmount;
    }
    if (startDate !== undefined) updates.startDate = startDate;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;

    loan = await Loan.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    // Sync corresponding Debit entry in Ledger if principal or startDate changed
    if (principalAmount !== undefined || startDate !== undefined) {
      await Ledger.findOneAndUpdate(
        { refType: 'loan', refId: loan._id, type: 'Debit', farmId: loan.farmId },
        {
          amount: loan.principalAmount,
          date: loan.startDate
        }
      );
    }

    await logActivity(req.user._id, 'Update Loan', `Updated loan configurations for ID: ${loan._id}`, req);

    res.status(200).json({
      success: true,
      data: loan
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add partial payment log to a loan
// @route   POST /api/loans/:id/payments
// @access  Private
export const addPayment = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const loan = await Loan.findOne(query).populate('customerId', 'name');
    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Loan record not found'
      });
    }

    const { amount, date, transactionId, notes } = req.body;
    const paymentDate = date || new Date();

    // Add payment subdocument
    loan.payments.push({
      amount,
      date: paymentDate,
      transactionId,
      notes
    });

    const calculations = getLoanCalculations(loan);

    if (calculations.remainingBalance <= 0) {
      loan.status = 'paid';
    }

    await loan.save();

    // Log corresponding credit entry in Ledger
    await Ledger.create({
      farmId: loan.farmId,
      customerId: loan.customerId._id,
      type: 'Credit',
      amount,
      date: paymentDate,
      reason: `Loan payment: Loan ID ${loan._id}`,
      refType: 'loan',
      refId: loan._id
    });

    await logActivity(
      req.user._id,
      'Add Loan Payment',
      `Recorded payment of ${amount} for customer ${loan.customerId.name}. Remaining balance: ${calculations.remainingBalance}`,
      req
    );

    if (loan.status === 'paid') {
      await Notification.create({
        farmId: loan.farmId,
        title: 'Loan Settled',
        message: `Loan of amount ₹${loan.principalAmount} for ${loan.customerId.name} has been fully settled.`,
        type: 'system'
      });
    }

    res.status(200).json({
      success: true,
      data: loan,
      calculations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete loan record (Admin Only)
// @route   DELETE /api/loans/:id
// @access  Private/Admin
export const deleteLoan = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const loan = await Loan.findOne(query);
    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Loan record not found'
      });
    }

    // Clean up all associated ledger records
    await Ledger.deleteMany({ refType: 'loan', refId: loan._id, farmId: loan.farmId });

    await loan.deleteOne();

    await logActivity(req.user._id, 'Delete Loan', `Deleted loan record ID: ${loan._id}`, req);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send manual WhatsApp loan reminder
// @route   POST /api/loans/:id/remind
// @access  Private
export const sendReminder = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const loan = await Loan.findOne(query).populate('customerId');
    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Loan record not found'
      });
    }

    const calcs = getLoanCalculations(loan);

    const result = await sendLoanDueReminder(
      loan.customerId.name,
      loan.customerId.phone,
      loan.principalAmount,
      loan.dueDate,
      calcs.remainingBalance
    );

    await logActivity(
      req.user._id,
      'Send Loan Reminder',
      `Dispatched WhatsApp reminder manually for loan ID: ${loan._id}`,
      req
    );

    res.status(200).json({
      success: true,
      data: 'WhatsApp reminder successfully sent',
      result
    });
  } catch (error) {
    next(error);
  }
};

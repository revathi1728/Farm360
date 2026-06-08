import Customer from '../models/Customer.js';
import Ledger from '../models/Ledger.js';
import Loan from '../models/Loan.js';
import ServiceBooking from '../models/ServiceBooking.js';
import logActivity from '../utils/activityLogger.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Get all customers (tenant scoped)
// @route   GET /api/customers
// @access  Private
export const getCustomers = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);
    const customers = await Customer.find(query);
    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single customer details (including outstanding balance, history)
// @route   GET /api/customers/:id
// @access  Private
export const getCustomer = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const farmId = customer.farmId;

    // Ledger logs
    const ledgerLogs = await Ledger.find({ customerId: customer._id, farmId }).sort({ date: -1 });

    // Outstanding balance calculations
    const debits = await Ledger.aggregate([
      { $match: { customerId: customer._id, farmId, type: 'Debit' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const credits = await Ledger.aggregate([
      { $match: { customerId: customer._id, farmId, type: 'Credit' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalDebits = debits[0]?.total || 0;
    const totalCredits = credits[0]?.total || 0;
    const outstandingBalance = Math.round((totalDebits - totalCredits) * 100) / 100;

    // Transactional history (loans, bookings)
    const loans = await Loan.find({ customerId: customer._id, farmId }).sort({ startDate: -1 });
    const bookings = await ServiceBooking.find({ customerId: customer._id, farmId }).sort({ bookingDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        customer,
        outstandingBalance,
        totalDebits,
        totalCredits,
        ledgerLogs,
        loans,
        bookings
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new customer
// @route   POST /api/customers
// @access  Private
export const createCustomer = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId) {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm to create customers'
      });
    }

    const { name, phone, village, address, notes } = req.body;

    // Check if phone number is already registered under this farm workspace
    const customerExists = await Customer.findOne({ farmId, phone });
    if (customerExists) {
      return res.status(400).json({
        success: false,
        error: 'A customer with this phone number already exists in this farm workspace'
      });
    }

    const customer = await Customer.create({
      farmId,
      name,
      phone,
      village,
      address,
      notes
    });

    await logActivity(req.user._id, 'Create Customer', `Created customer: ${name} (${phone})`, req);

    res.status(201).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a customer
// @route   PUT /api/customers/:id
// @access  Private
export const updateCustomer = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    let customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    const { name, phone, village, address, notes } = req.body;

    // Check if phone is being updated to a number already registered under this farm
    if (phone && phone !== customer.phone) {
      const customerExists = await Customer.findOne({ farmId: customer.farmId, phone });
      if (customerExists) {
        return res.status(400).json({
          success: false,
          error: 'A customer with this phone number already exists in this farm workspace'
        });
      }
    }

    customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await logActivity(req.user._id, 'Update Customer', `Updated customer: ${customer.name}`, req);

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a customer
// @route   DELETE /api/customers/:id
// @access  Private
export const deleteCustomer = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const customer = await Customer.findOne(query);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }

    await customer.deleteOne();

    await logActivity(req.user._id, 'Delete Customer', `Deleted customer ID: ${req.params.id}`, req);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

import Service from '../models/Service.js';
import ServiceBooking from '../models/ServiceBooking.js';
import Customer from '../models/Customer.js';
import Ledger from '../models/Ledger.js';
import logActivity from '../utils/activityLogger.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// ==========================================
// Service (Equipment) CRUD
// ==========================================

// @desc    Get all services/equipment
// @route   GET /api/services
// @access  Private
export const getServices = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);
    const services = await Service.find(query);
    res.status(200).json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service/equipment
// @route   GET /api/services/:id
// @access  Private
export const getService = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const service = await Service.findOne(query);

    if (!service) {
      return res.status(404).json({
        success: false,
        error: 'Equipment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new service/equipment
// @route   POST /api/services
// @access  Private
export const createService = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId) {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm to create services'
      });
    }

    const { equipmentName, category, defaultRate, billingType, status } = req.body;

    const service = await Service.create({
      farmId,
      equipmentName,
      category,
      defaultRate,
      billingType,
      status: status || 'available'
    });

    await logActivity(req.user._id, 'Create Service', `Created equipment: ${equipmentName}`, req);

    res.status(201).json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a service/equipment
// @route   PUT /api/services/:id
// @access  Private
export const updateService = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    let service = await Service.findOne(query);

    if (!service) {
      return res.status(404).json({
        success: false,
        error: 'Equipment not found'
      });
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    await logActivity(req.user._id, 'Update Service', `Updated equipment: ${service.equipmentName}`, req);

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a service/equipment
// @route   DELETE /api/services/:id
// @access  Private
export const deleteService = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const service = await Service.findOne(query);

    if (!service) {
      return res.status(404).json({
        success: false,
        error: 'Equipment not found'
      });
    }

    await service.deleteOne();

    await logActivity(req.user._id, 'Delete Service', `Deleted equipment ID: ${req.params.id}`, req);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ServiceBooking CRUD
// ==========================================

// Helper to handle Ledger synchronization when booking status is modified
const handleBookingLedgerSync = async (booking, farmId) => {
  if (booking.status === 'Completed') {
    // Check if ledger entry already exists
    const existingLedger = await Ledger.findOne({ refType: 'booking', refId: booking._id, farmId });
    if (!existingLedger) {
      const services = await Service.find({ _id: { $in: booking.equipmentIds } });
      const category = services.length > 0 ? services.map(s => s.category).join(', ') : 'Equipment';

      await Ledger.create({
        farmId,
        customerId: booking.customerId,
        type: 'Debit',
        amount: booking.totalAmount,
        date: booking.workDate || new Date(),
        reason: `Service: ${category} work`,
        refType: 'booking',
        refId: booking._id
      });
    }
  } else {
    // If not completed, make sure no booking ledger exists
    await Ledger.deleteMany({ refType: 'booking', refId: booking._id, farmId });
  }
};

// @desc    Get all service bookings
// @route   GET /api/services/bookings
// @access  Private
export const getBookings = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);
    const bookings = await ServiceBooking.find(query)
      .populate('customerId')
      .populate('equipmentIds')
      .sort({ bookingDate: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single service booking
// @route   GET /api/services/bookings/:id
// @access  Private
export const getBooking = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const booking = await ServiceBooking.findOne(query)
      .populate('customerId')
      .populate('equipmentIds');

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new booking
// @route   POST /api/services/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const farmId = req.user.farmId;
    if (!farmId) {
      return res.status(400).json({
        success: false,
        error: 'User must belong to a farm to create bookings'
      });
    }

    let { customerId, inlineCustomer, equipmentIds, workDate, hours, acres, trips, rate, totalAmount, notes, status } = req.body;

    // Handle inline customer creation if inlineCustomer payload is provided
    if (inlineCustomer) {
      const { name, phone, village, address } = inlineCustomer;
      let customer = await Customer.findOne({ farmId, phone });
      if (!customer) {
        customer = await Customer.create({
          farmId,
          name,
          phone,
          village,
          address
        });
        await logActivity(req.user._id, 'Create Customer', `Inline customer created during booking: ${name}`, req);
      }
      customerId = customer._id;
    }

    if (!customerId) {
      return res.status(400).json({
        success: false,
        error: 'Either customerId or inlineCustomer must be provided'
      });
    }

    const booking = await ServiceBooking.create({
      farmId,
      customerId,
      equipmentIds,
      workDate,
      hours: hours || 0,
      acres: acres || 0,
      trips: trips || 0,
      rate,
      totalAmount,
      notes,
      status: status || 'Pending'
    });

    // Check if we need to sync to ledger right away
    await handleBookingLedgerSync(booking, farmId);

    await logActivity(req.user._id, 'Create Booking', `Created service booking ID: ${booking._id}`, req);

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a booking
// @route   PUT /api/services/bookings/:id
// @access  Private
export const updateBooking = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    let booking = await ServiceBooking.findOne(query);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    booking = await ServiceBooking.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Handle ledger updates based on new state
    await handleBookingLedgerSync(booking, booking.farmId);

    await logActivity(req.user._id, 'Update Booking', `Updated booking ID: ${booking._id}`, req);

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a booking
// @route   DELETE /api/services/bookings/:id
// @access  Private
export const deleteBooking = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const booking = await ServiceBooking.findOne(query);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    // Clean up associated ledger records before deleting booking
    await Ledger.deleteMany({ refType: 'booking', refId: booking._id, farmId: booking.farmId });

    await booking.deleteOne();

    await logActivity(req.user._id, 'Delete Booking', `Deleted booking ID: ${req.params.id}`, req);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

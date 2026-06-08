import Customer from '../models/Customer.js';
import Loan from '../models/Loan.js';
import Service from '../models/Service.js';
import ServiceBooking from '../models/ServiceBooking.js';
import Inventory from '../models/Inventory.js';
import Ledger from '../models/Ledger.js';
import { getLoanCalculations } from './loanController.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Retrieve aggregated business insights for the homepage dashboard
// @route   GET /api/dashboard
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const query = getTenantQuery(req);

    // 1. Customer Counts
    const totalCustomers = await Customer.countDocuments(query);

    // 2. Outstanding Balance (Debits - Credits on Ledger)
    const ledgerSums = await Ledger.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);
    const debits = ledgerSums.find(item => item._id === 'Debit')?.total || 0;
    const credits = ledgerSums.find(item => item._id === 'Credit')?.total || 0;
    const outstandingAmount = Math.round((debits - credits) * 100) / 100;

    // 3. Loan Calculations
    const activeLoans = await Loan.find({ ...query, status: 'active' }).populate('customerId', 'name');
    let totalActiveLoanPrincipal = 0;
    let pendingCollections = 0;
    const upcomingLoans = [];

    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);

    activeLoans.forEach((loan) => {
      totalActiveLoanPrincipal += loan.principalAmount;
      const calcs = getLoanCalculations(loan, now);
      pendingCollections += calcs.remainingBalance;

      // Check if due in the next 30 days
      const dueDate = new Date(loan.dueDate);
      if (dueDate >= now && dueDate <= thirtyDaysFromNow) {
        upcomingLoans.push({
          id: loan._id,
          customerName: loan.customerId ? loan.customerId.name : 'Unknown',
          dueDate: loan.dueDate,
          remainingBalance: calcs.remainingBalance,
          principalAmount: loan.principalAmount
        });
      }
    });

    // Sort upcoming loans by due date
    upcomingLoans.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    // 4. Today's Bookings
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const todaysBookingsCount = await ServiceBooking.countDocuments({
      ...query,
      workDate: { $gte: todayStart, $lte: todayEnd }
    });

    // 5. Monthly Revenue (Completed Service Bookings in current month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthlyBookings = await ServiceBooking.find({
      ...query,
      status: 'Completed',
      workDate: { $gte: startOfMonth }
    });
    const monthlyRevenue = Math.round(monthlyBookings.reduce((sum, b) => sum + b.totalAmount, 0) * 100) / 100;

    // 6. Equipment/Service Usage Stats
    const equipmentStats = await Service.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    const equipmentCount = {
      available: equipmentStats.find(e => e._id === 'available')?.count || 0,
      rented: equipmentStats.find(e => e._id === 'rented')?.count || 0,
      maintenance: equipmentStats.find(e => e._id === 'maintenance')?.count || 0,
      total: await Service.countDocuments(query)
    };

    // 7. Inventory Stats
    const totalInventoryItems = await Inventory.countDocuments(query);
    const lowStockCount = await Inventory.countDocuments({
      ...query,
      $expr: { $lte: ['$stockQuantity', '$lowStockThreshold'] }
    });

    res.status(200).json({
      success: true,
      data: {
        customers: {
          total: totalCustomers
        },
        outstandingAmount,
        loans: {
          activeCount: activeLoans.length,
          totalActivePrincipal: Math.round(totalActiveLoanPrincipal * 100) / 100,
          pendingCollections: Math.round(pendingCollections * 100) / 100,
          upcomingDueDates: upcomingLoans.slice(0, 5)
        },
        bookings: {
          todayCount: todaysBookingsCount
        },
        monthlyRevenue,
        equipment: equipmentCount,
        inventory: {
          totalItems: totalInventoryItems,
          lowStockAlertsCount: lowStockCount
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

import http from 'http';
import connectDB from '../src/config/db.js';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Farm from '../src/models/Farm.js';
import Customer from '../src/models/Customer.js';
import Service from '../src/models/Service.js';
import ServiceBooking from '../src/models/ServiceBooking.js';
import Ledger from '../src/models/Ledger.js';
import Payment from '../src/models/Payment.js';
import Inventory from '../src/models/Inventory.js';
import Loan from '../src/models/Loan.js';
import CropTrade from '../src/models/CropTrade.js';
import ActivityLog from '../src/models/ActivityLog.js';
import Notification from '../src/models/Notification.js';

// Set env before loading app
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/farm360_test';
process.env.JWT_SECRET = 'test_secret_key_123456_develop_saas_farm';
process.env.PORT = '5001';

import app from '../src/app.js';

// Helper for HTTP requests
const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('=== Farm360 Multi-Tenant SaaS API Integration Tests ===');

  let server;
  try {
    // Connect to database
    await connectDB();
    console.log('[TEST] Connected to test database.');

    // Clear old test records
    await Promise.all([
      User.deleteMany({}),
      Farm.deleteMany({}),
      Customer.deleteMany({}),
      Service.deleteMany({}),
      ServiceBooking.deleteMany({}),
      Ledger.deleteMany({}),
      Payment.deleteMany({}),
      Inventory.deleteMany({}),
      Loan.deleteMany({}),
      CropTrade.deleteMany({}),
      ActivityLog.deleteMany({}),
      Notification.deleteMany({})
    ]);
    console.log('[TEST] Cleared test database.');

    // Start server
    server = app.listen(5001, () => {
      console.log('[TEST] Test server running on port 5001.');
    });

    // 1. Register Tenant 1 (MAIN_FARMER)
    console.log('\n--- 1. Registering Tenant 1 (Lotus Farms) ---');
    const t1RegRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      name: 'Lotus Admin',
      email: 'admin@lotusfarms.com',
      password: 'LotusPassword360!',
      farmName: 'Lotus Farms',
      ownerName: 'Ramu Reddy',
      phone: '9876543210',
      village: 'Kovvur',
      acresOwned: 15
    });

    let t1Token = '';
    let t1FarmId = '';
    if (t1RegRes.statusCode === 201 && t1RegRes.body.success) {
      console.log('✓ Tenant 1 registered successfully.');
      t1Token = t1RegRes.body.token;
      t1FarmId = t1RegRes.body.user.farmId;
      console.log(`  Farm ID: ${t1FarmId}`);
    } else {
      throw new Error(`Tenant 1 registration failed: ${JSON.stringify(t1RegRes.body)}`);
    }

    // 2. Register Tenant 2 (Orchid Farms) to test boundary isolation
    console.log('\n--- 2. Registering Tenant 2 (Orchid Farms) ---');
    const t2RegRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      name: 'Orchid Admin',
      email: 'admin@orchidfarms.com',
      password: 'OrchidPassword360!',
      farmName: 'Orchid Farms',
      ownerName: 'Shiva Kumar',
      phone: '8765432109',
      village: 'Rajamahendravaram',
      acresOwned: 25
    });

    let t2Token = '';
    let t2FarmId = '';
    if (t2RegRes.statusCode === 201 && t2RegRes.body.success) {
      console.log('✓ Tenant 2 registered successfully.');
      t2Token = t2RegRes.body.token;
      t2FarmId = t2RegRes.body.user.farmId;
      console.log(`  Farm ID: ${t2FarmId}`);
    } else {
      throw new Error(`Tenant 2 registration failed: ${JSON.stringify(t2RegRes.body)}`);
    }

    // 3. Create Customer under Tenant 1
    console.log('\n--- 3. Creating Customer under Tenant 1 ---');
    const customerRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/customers',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      name: 'Venkatesh',
      phone: '9988776655',
      village: 'Kovvur',
      address: 'Near Old Rama Temple',
      notes: 'Paddy grower'
    });

    let customerId = '';
    if (customerRes.statusCode === 201 && customerRes.body.success) {
      console.log('✓ Customer created under Tenant 1.');
      customerId = customerRes.body.data._id;
    } else {
      throw new Error(`Customer creation failed: ${JSON.stringify(customerRes.body)}`);
    }

    // 4. Create Machinery/Service under Tenant 1
    console.log('\n--- 4. Registering Tractor Rental Service under Tenant 1 ---');
    const serviceRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/services',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      equipmentName: 'Mahindra Arjun 555 DI',
      category: 'Tractor',
      defaultRate: 900,
      billingType: 'Per Hour'
    });

    let serviceId = '';
    if (serviceRes.statusCode === 201 && serviceRes.body.success) {
      console.log('✓ Tractor registered successfully.');
      serviceId = serviceRes.body.data._id;
    } else {
      throw new Error(`Tractor register failed: ${JSON.stringify(serviceRes.body)}`);
    }

    // 5. Create Service Booking under Tenant 1
    console.log('\n--- 5. Booking Rental Service ---');
    const bookingRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/services/bookings',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      customerId: customerId,
      equipmentIds: [serviceId],
      workDate: new Date().toISOString(),
      hours: 10,
      rate: 900,
      totalAmount: 9000,
      notes: 'Tilling Kovvur fields',
      status: 'Pending'
    });

    let bookingId = '';
    if (bookingRes.statusCode === 201 && bookingRes.body.success) {
      console.log('✓ Rental booked successfully.');
      bookingId = bookingRes.body.data._id;
    } else {
      throw new Error(`Rental booking failed: ${JSON.stringify(bookingRes.body)}`);
    }

    // 6. Complete Booking and verify Ledger Auto-Debit
    console.log('\n--- 6. Completing Booking & Verifying Khata Auto-Debit ---');
    const completeBookingRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: `/api/services/bookings/${bookingId}`,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      status: 'Completed'
    });

    if (completeBookingRes.statusCode === 200 && completeBookingRes.body.success) {
      console.log('✓ Booking status updated to Completed.');
      
      // Look up ledger logs for this customer
      const ledgerRes = await makeRequest({
        hostname: 'localhost',
        port: 5001,
        path: `/api/ledger?customerId=${customerId}`,
        method: 'GET',
        headers: { 'Authorization': `Bearer ${t1Token}` }
      });

      const logs = ledgerRes.body.data;
      const autoDebit = logs.find(log => log.refType === 'booking' && log.type === 'Debit' && log.amount === 9000);
      if (autoDebit) {
        console.log('✓ Auto-debit verified successfully: ₹9,000 recorded in customer ledger.');
      } else {
        throw new Error(`Auto-debit ledger entry not found! Logs: ${JSON.stringify(logs)}`);
      }
    } else {
      throw new Error(`Booking status update failed: ${JSON.stringify(completeBookingRes.body)}`);
    }

    // 7. Collect Payment and Verify Ledger Auto-Credit
    console.log('\n--- 7. Logging Payment Collection & Verifying Ledger Credit ---');
    const paymentRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/ledger/payments',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      customerId: customerId,
      amount: 4000,
      paymentMethod: 'UPI',
      notes: 'GPay token'
    });

    if (paymentRes.statusCode === 201 && paymentRes.body.success) {
      console.log('✓ Payment of ₹4,000 registered.');
      
      // Verify customer ledger balance details
      const balRes = await makeRequest({
        hostname: 'localhost',
        port: 5001,
        path: `/api/customers/${customerId}`,
        method: 'GET',
        headers: { 'Authorization': `Bearer ${t1Token}` }
      });

      const outstanding = balRes.body.data.outstandingBalance;
      console.log(`✓ Net Customer Outstanding Balance: ₹${outstanding}`);
      if (outstanding === 5000) {
        console.log('✓ Math verification: ₹9,000 (Debit) - ₹4,000 (Credit) = ₹5,000 Outstanding. CORRECT.');
      } else {
        throw new Error(`Outstanding calculations incorrect: ${outstanding}`);
      }
    } else {
      throw new Error(`Payment collection failed: ${JSON.stringify(paymentRes.body)}`);
    }

    // 8. Issue Loan with Simple Interest
    console.log('\n--- 8. Granting Crop Loan & Testing Accruals ---');
    // Issue a 50,000 loan at 24% P.A. backdated by 30 days
    const backdate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const loanRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/loans',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      customerId: customerId,
      principalAmount: 50000,
      interestRate: 24,
      startDate: backdate.toISOString(),
      dueDate: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Seed purchase credit'
    });

    if (loanRes.statusCode === 201 && loanRes.body.success) {
      const loanId = loanRes.body.data._id;
      console.log('✓ Loan issued.');

      // Check computations
      const calcRes = await makeRequest({
        hostname: 'localhost',
        port: 5001,
        path: `/api/loans/${loanId}`,
        method: 'GET',
        headers: { 'Authorization': `Bearer ${t1Token}` }
      });

      const calculations = calcRes.body.data.calculations;
      console.log(`  Days elapsed: ${calculations.daysElapsed} days`);
      console.log(`  Accrued interest (simple): ₹${calculations.interestAccrued}`);
      console.log(`  Total balance due: ₹${calculations.remainingBalance}`);

      if (calculations.daysElapsed === 30 && calculations.interestAccrued > 950 && calculations.interestAccrued < 1005) {
        console.log('✓ Interest accruals validated successfully.');
      } else {
        throw new Error(`Accruals verification failed: ${JSON.stringify(calculations)}`);
      }
    } else {
      throw new Error(`Loan issue failed: ${JSON.stringify(loanRes.body)}`);
    }

    // 8.1. Issue Loan with Flat Interest
    console.log('\n--- 8.1. Granting Flat Interest Crop Loan & Testing Calculations ---');
    const flatLoanRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/loans',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      customerId: customerId,
      principalAmount: 10000,
      interestType: 'Flat',
      flatInterestAmount: 1500,
      startDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Flat rate fertilizer credit'
    });

    if (flatLoanRes.statusCode === 201 && flatLoanRes.body.success) {
      const loanId = flatLoanRes.body.data._id;
      console.log('✓ Flat Interest Loan issued.');

      // Check computations
      const calcRes = await makeRequest({
        hostname: 'localhost',
        port: 5001,
        path: `/api/loans/${loanId}`,
        method: 'GET',
        headers: { 'Authorization': `Bearer ${t1Token}` }
      });

      const calculations = calcRes.body.data.calculations;
      console.log(`  Accrued flat interest: ₹${calculations.interestAccrued}`);
      console.log(`  Total balance due: ₹${calculations.remainingBalance}`);

      if (calculations.interestAccrued === 1500 && calculations.remainingBalance === 11500) {
        console.log('✓ Flat interest calculations validated successfully.');
      } else {
        throw new Error(`Flat interest verification failed: ${JSON.stringify(calculations)}`);
      }
    } else {
      throw new Error(`Flat Loan issue failed: ${JSON.stringify(flatLoanRes.body)}`);
    }

    // 9. Add Inventory Item & Validate Low-Stock Alert
    console.log('\n--- 9. Verifying Inventory stock tracking ---');
    const inventoryRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: '/api/inventory',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${t1Token}`
      }
    }, {
      itemName: 'DAP Fertilizer',
      category: 'Fertilizers',
      stockQuantity: 3,
      unit: 'Bags',
      lowStockThreshold: 10,
      notes: 'Godown room C'
    });

    if (inventoryRes.statusCode === 201 && inventoryRes.body.success) {
      console.log('✓ DAP Fertilizer logged at stock qty: 3.');

      // Retrieve low stock alerts
      const alertRes = await makeRequest({
        hostname: 'localhost',
        port: 5001,
        path: '/api/inventory/alerts',
        method: 'GET',
        headers: { 'Authorization': `Bearer ${t1Token}` }
      });

      if (alertRes.statusCode === 200 && alertRes.body.alertsCount > 0) {
        console.log(`✓ Low stock alert detected: ${alertRes.body.data[0].itemName} (Stock: ${alertRes.body.data[0].stockQuantity} Bags, Threshold: ${alertRes.body.data[0].lowStockThreshold} Bags).`);
      } else {
        throw new Error(`Low stock alert count was 0: ${JSON.stringify(alertRes.body)}`);
      }
    } else {
      throw new Error(`Inventory item create failed: ${JSON.stringify(inventoryRes.body)}`);
    }

    // 10. Verify Tenant Boundaries (Tenant 2 isolation validation)
    console.log('\n--- 10. Validating Strict Multi-Tenant Data Isolation ---');
    
    // Tenant 2 attempts to view Tenant 1's customer
    const t2CustViewRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: `/api/customers/${customerId}`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${t2Token}` }
    });

    console.log(`  Tenant 2 fetch customer request status: ${t2CustViewRes.statusCode}`);
    
    // Tenant 2 attempts to fetch Tenant 1's services list
    const t2SrvListRes = await makeRequest({
      hostname: 'localhost',
      port: 5001,
      path: `/api/services`,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${t2Token}` }
    });

    console.log(`  Tenant 2 services count: ${t2SrvListRes.body.count}`);

    if (t2CustViewRes.statusCode === 404 && t2SrvListRes.body.count === 0) {
      console.log('✓ SECURITY PASSED: Tenant 2 cannot access Tenant 1\'s database records.');
    } else {
      throw new Error(`Data isolation breach! Tenant 2 request output: CustStatus=${t2CustViewRes.statusCode}, ServicesCount=${t2SrvListRes.body.count}`);
    }

    console.log('\n======================================================');
    console.log('✓ All Multi-Tenant SaaS API Integration Tests Passed.');
    console.log('======================================================');

  } catch (error) {
    console.error(`\n✖ TEST SUITE FAILURE: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close(() => {
        console.log('[TEST] Test server shut down.');
        process.exit();
      });
    }
  }
};

runTests();

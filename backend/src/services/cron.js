import cron from 'node-cron';
import Loan from '../models/Loan.js';
import Notification from '../models/Notification.js';
import { getLoanCalculations } from '../controllers/loanController.js';
import { sendLoanDueReminder } from './whatsapp.js';

/**
 * Iterates through active loans to find ones that are upcoming due (3 days) or overdue.
 * Sends WhatsApp notification reminders and adds in-app alerts.
 */
export const checkDueLoansAndAlert = async () => {
  console.log('[CRON] Starting daily scan for loan due dates...');
  try {
    const activeLoans = await Loan.find({ status: { $in: ['active', 'overdue'] } }).populate('customerId');
    const now = new Date();
    
    // Normalize date to compare days
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    for (const loan of activeLoans) {
      if (!loan.customerId) continue;

      const calculations = getLoanCalculations(loan, now);
      
      if (calculations.remainingBalance <= 0) continue;

      const dueDate = new Date(loan.dueDate);
      const dueDateNormalized = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());

      const msDiff = dueDateNormalized.getTime() - today.getTime();
      const daysDiff = Math.round(msDiff / (1000 * 60 * 60 * 24));

      // 1. Overdue logic
      if (daysDiff < 0) {
        if (loan.status !== 'overdue') {
          loan.status = 'overdue';
          await loan.save();

          await Notification.create({
            farmId: loan.farmId,
            title: 'Loan Overdue Alert',
            message: `Loan for customer ${loan.customerId.name} is overdue by ${Math.abs(daysDiff)} days. Remaining balance: ₹${calculations.remainingBalance}`,
            type: 'loan_due'
          });

          await sendLoanDueReminder(
            loan.customerId.name,
            loan.customerId.phone,
            loan.principalAmount,
            loan.dueDate,
            calculations.remainingBalance
          );
        }
      } 
      // 2. Upcoming due logic (Exactly 3 days notice)
      else if (daysDiff === 3) {
        await Notification.create({
          farmId: loan.farmId,
          title: 'Upcoming Loan Maturity',
          message: `Loan for customer ${loan.customerId.name} is due in 3 days. Balance: ₹${calculations.remainingBalance}`,
          type: 'loan_due'
        });

        await sendLoanDueReminder(
          loan.customerId.name,
          loan.customerId.phone,
          loan.principalAmount,
          loan.dueDate,
          calculations.remainingBalance
        );
      }
      // 3. Due today
      else if (daysDiff === 0) {
        await Notification.create({
          farmId: loan.farmId,
          title: 'Loan Due Today',
          message: `Loan for customer ${loan.customerId.name} is due today! Balance: ₹${calculations.remainingBalance}`,
          type: 'loan_due'
        });

        await sendLoanDueReminder(
          loan.customerId.name,
          loan.customerId.phone,
          loan.principalAmount,
          loan.dueDate,
          calculations.remainingBalance
        );
      }
    }
    console.log('[CRON] Loan scan completed successfully.');
  } catch (error) {
    console.error(`[CRON ERROR] Loan scheduler failed: ${error.message}`);
  }
};

// Setup cron schedule (Runs every day at 8:00 AM)
export const initSchedulers = () => {
  cron.schedule('0 8 * * *', async () => {
    await checkDueLoansAndAlert();
  });
  console.log('[CRON] Automated scheduled jobs initialized (Daily at 8:00 AM).');
};

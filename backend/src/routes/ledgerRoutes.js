import express from 'express';
import {
  getLedgerLogs,
  getCustomerBalance,
  logPayment,
  getPayments
} from '../controllers/ledgerController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { paymentValidators } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getLedgerLogs);

router.route('/balance/:customerId')
  .get(getCustomerBalance);

router.route('/payments')
  .get(getPayments)
  .post(validate(paymentValidators.create), logPayment);

export default router;

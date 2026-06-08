import express from 'express';
import {
  createLoan,
  getLoans,
  getLoan,
  updateLoan,
  addPayment,
  deleteLoan,
  sendReminder
} from '../controllers/loanController.js';

import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { loanValidators } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(validate(loanValidators.create), createLoan)
  .get(getLoans);

router
  .route('/:id')
  .get(getLoan)
  .put(validate(loanValidators.update), updateLoan)
  .delete(authorize('MAIN_FARMER', 'SUPER_ADMIN'), deleteLoan);

router.post('/:id/payments', validate(loanValidators.addPayment), addPayment);
router.post('/:id/remind', sendReminder);

export default router;

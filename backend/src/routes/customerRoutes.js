import express from 'express';
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer
} from '../controllers/customerController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { customerValidators } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getCustomers)
  .post(validate(customerValidators.createOrUpdate), createCustomer);

router.route('/:id')
  .get(getCustomer)
  .put(validate(customerValidators.createOrUpdate), updateCustomer)
  .delete(deleteCustomer);

export default router;

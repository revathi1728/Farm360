import express from 'express';
import {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  deleteBooking
} from '../controllers/serviceController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { serviceValidators, bookingValidators } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

// Services (Equipment) Routes
router.route('/')
  .get(getServices)
  .post(validate(serviceValidators.createOrUpdate), createService);

router.route('/:id')
  .get(getService)
  .put(validate(serviceValidators.createOrUpdate), updateService)
  .delete(deleteService);

// Bookings Routes
router.route('/bookings')
  .get(getBookings)
  .post(validate(bookingValidators.create), createBooking);

router.route('/bookings/:id')
  .get(getBooking)
  .put(updateBooking) // Let's keep it flexible or use validation if we want, but since booking has conditional inlineCustomer or customerId we validate custom scenarios in controller or can use validate
  .delete(deleteBooking);

export default router;

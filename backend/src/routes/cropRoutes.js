import express from 'express';
import {
  recordTrade,
  getTrades,
  getDealerDirectory,
  getCropAnalytics
} from '../controllers/cropTradeController.js';

import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cropTradeValidators } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(validate(cropTradeValidators.trade), recordTrade)
  .get(getTrades);

router.get('/dealers', getDealerDirectory);
router.get('/analytics', getCropAnalytics);

export default router;

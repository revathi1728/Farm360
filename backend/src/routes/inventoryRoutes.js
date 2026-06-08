import express from 'express';
import {
  getInventoryItems,
  getLowStockAlerts,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem
} from '../controllers/inventoryController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { inventoryValidators } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getInventoryItems)
  .post(validate(inventoryValidators.createOrUpdate), createInventoryItem);

router.route('/alerts')
  .get(getLowStockAlerts);

router.route('/:id')
  .get(getInventoryItem)
  .put(validate(inventoryValidators.createOrUpdate), updateInventoryItem)
  .delete(deleteInventoryItem);

export default router;

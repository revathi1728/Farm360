import express from 'express';
import { exportLoanPDF, exportCropTradesExcel } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/loans/:id/pdf', exportLoanPDF);
router.get('/crops/excel', exportCropTradesExcel);

export default router;

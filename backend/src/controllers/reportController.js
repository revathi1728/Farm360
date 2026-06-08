import Loan from '../models/Loan.js';
import CropTrade from '../models/CropTrade.js';
import { generateLoanPDF, generateCropTradingExcel } from '../services/reportService.js';
import { getTenantQuery } from '../utils/tenantHelper.js';

// @desc    Export a detailed loan statement in PDF format (tenant scoped)
// @route   GET /api/reports/loans/:id/pdf
// @access  Private
export const exportLoanPDF = async (req, res, next) => {
  try {
    const query = getTenantQuery(req, { _id: req.params.id });
    const loan = await Loan.findOne(query)
      .populate('customerId', 'name phone village address')
      .populate('payments');

    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Loan record not found'
      });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=loan_statement_${loan._id}.pdf`
    );

    generateLoanPDF(loan, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Export crop trading ledger history in Excel spreadsheet format (tenant scoped)
// @route   GET /api/reports/crops/excel
// @access  Private
export const exportCropTradesExcel = async (req, res, next) => {
  try {
    const { cropName, type } = req.query;
    
    const query = getTenantQuery(req);

    if (cropName) query.cropName = cropName;
    if (type) query.type = type;

    const trades = await CropTrade.find(query)
      .populate('customerId', 'name')
      .sort({ date: -1 });

    await generateCropTradingExcel(trades, res);
  } catch (error) {
    next(error);
  }
};

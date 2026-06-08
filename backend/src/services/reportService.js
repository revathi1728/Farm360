import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { getLoanCalculations } from '../controllers/loanController.js';

/**
 * Generates a PDF statement for a specific Loan.
 * Pipes the resulting file stream directly into the Express response object.
 */
export const generateLoanPDF = (loan, res) => {
  const doc = new PDFDocument({ margin: 50 });

  doc.pipe(res);

  const calculations = getLoanCalculations(loan);

  // HEADER TITLE
  doc
    .fillColor('#1b4332')
    .fontSize(24)
    .text('FARM360 SMART PLATFORM', { align: 'center' })
    .fontSize(10)
    .fillColor('#52b788')
    .text('Smart Agricultural Business Management', { align: 'center' })
    .moveDown(1.5);

  doc
    .strokeColor('#d3d3d3')
    .lineWidth(1)
    .moveTo(50, 100)
    .lineTo(550, 100)
    .stroke();

  // LOAN SUMMARY
  doc
    .fillColor('#333333')
    .fontSize(16)
    .text('Loan Agreement & Statement', 50, 115)
    .fontSize(10)
    .text(`Statement Date: ${new Date().toLocaleDateString()}`, { align: 'right' })
    .moveDown(1);

  // Customer Details
  const customer = loan.customerId || {};
  doc
    .fillColor('#2d6a4f')
    .fontSize(12)
    .text('Customer Details', 50, 160)
    .fillColor('#333333')
    .fontSize(10)
    .text(`Name: ${customer.name || 'N/A'}`)
    .text(`Phone: ${customer.phone || 'N/A'}`)
    .text(`Village: ${customer.village || 'N/A'}`)
    .text(`Address: ${customer.address || 'N/A'}`);

  // Loan Parameters
  doc
    .fillColor('#2d6a4f')
    .fontSize(12)
    .text('Loan Parameters', 320, 160)
    .fillColor('#333333')
    .fontSize(10)
    .text(`Loan ID: ${loan._id}`, 320)
    .text(`Principal: ₹${loan.principalAmount}`, 320)
    .text(
      loan.interestType === 'Flat'
        ? `Interest: Flat ₹${loan.flatInterestAmount}`
        : `Interest Rate: ${loan.interestRate}% P.A. (Simple Interest)`,
      320
    )
    .text(`Start Date: ${new Date(loan.startDate).toLocaleDateString()}`, 320)
    .text(`Due Date: ${new Date(loan.dueDate).toLocaleDateString()}`, 320)
    .text(`Status: ${loan.status.toUpperCase()}`, 320);

  doc.moveDown(3);

  // BALANCE SHEET
  doc
    .strokeColor('#d3d3d3')
    .lineWidth(1)
    .moveTo(50, 240)
    .lineTo(550, 240)
    .stroke();

  doc
    .fillColor('#2d6a4f')
    .fontSize(12)
    .text('Outstanding Ledger Calculations', 50, 255)
    .fillColor('#333333')
    .fontSize(10)
    .text(`Days Accrued: ${calculations.daysElapsed} days`, 50, 275)
    .text(`Interest Accrued: ₹${calculations.interestAccrued}`, 50, 290)
    .text(`Total Amount Due: ₹${calculations.totalAmountDue}`, 320, 275)
    .text(`Total Paid To Date: ₹${calculations.totalPaid}`, 320, 290)
    .fontSize(11)
    .fillColor('#b7094c')
    .text(`Remaining Balance Due: ₹${calculations.remainingBalance}`, 320, 310);

  doc.moveDown(4);

  // REPAYMENT TABLE
  doc
    .fillColor('#2d6a4f')
    .fontSize(12)
    .text('Payment Transaction History', 50, 340);

  const tableTop = 360;
  doc
    .fontSize(10)
    .fillColor('#1b4332')
    .text('Date', 50, tableTop)
    .text('Amount', 150, tableTop)
    .text('Transaction ID', 250, tableTop)
    .text('Notes / Memo', 380, tableTop);

  doc
    .strokeColor('#2d6a4f')
    .lineWidth(1)
    .moveTo(50, tableTop + 15)
    .lineTo(550, tableTop + 15)
    .stroke();

  let rowY = tableTop + 25;
  doc.fillColor('#333333');

  if (loan.payments.length === 0) {
    doc.text('No payment transactions logged yet.', 50, rowY);
  } else {
    loan.payments.forEach((payment) => {
      if (rowY > 700) {
        doc.addPage();
        rowY = 50;
      }

      doc
        .text(new Date(payment.date).toLocaleDateString(), 50, rowY)
        .text(`₹${payment.amount}`, 150, rowY)
        .text(payment.transactionId || 'N/A', 250, rowY)
        .text(payment.notes || '-', 380, rowY);

      rowY += 20;
    });
  }

  doc
    .fontSize(8)
    .fillColor('#777777')
    .text('This is a computer-generated ledger statement and does not require a signature.', 50, 720, {
      align: 'center'
    });

  doc.end();
};

/**
 * Generates an Excel sheet listing Crop Trading ledger and sales totals.
 */
export const generateCropTradingExcel = async (trades, res) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Crop Trading Register');

  worksheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Crop Name', key: 'cropName', width: 15 },
    { header: 'Trade Type', key: 'type', width: 12 },
    { header: 'Quantity', key: 'quantity', width: 12 },
    { header: 'Price Per Unit (₹)', key: 'pricePerUnit', width: 18 },
    { header: 'Total Value (₹)', key: 'totalPrice', width: 18 },
    { header: 'Dealer Name', key: 'dealerName', width: 20 },
    { header: 'Dealer Contact', key: 'dealerContact', width: 18 },
    { header: 'Customer Source', key: 'customer', width: 20 },
    { header: 'Notes/Memo', key: 'notes', width: 25 }
  ];

  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1B4332' }
  };

  trades.forEach((trade) => {
    worksheet.addRow({
      date: new Date(trade.date).toLocaleDateString(),
      cropName: trade.cropName,
      type: trade.type.toUpperCase(),
      quantity: trade.quantity,
      pricePerUnit: trade.pricePerUnit,
      totalPrice: trade.totalPrice,
      dealerName: trade.dealerName,
      dealerContact: trade.dealerContact || 'N/A',
      customer: trade.customerId ? trade.customerId.name : 'External',
      notes: trade.notes || ''
    });
  });

  const totalRowNumber = trades.length + 3;
  worksheet.getCell(`E${totalRowNumber}`).value = 'Net Profits / Total:';
  worksheet.getCell(`E${totalRowNumber}`).font = { bold: true };

  const totalSales = trades
    .filter((t) => t.type === 'sale')
    .reduce((sum, t) => sum + t.totalPrice, 0);
  const totalPurchases = trades
    .filter((t) => t.type === 'purchase')
    .reduce((sum, t) => sum + t.totalPrice, 0);
  const profit = totalSales - totalPurchases;

  worksheet.getCell(`F${totalRowNumber}`).value = profit;
  worksheet.getCell(`F${totalRowNumber}`).font = { bold: true, color: { argb: profit >= 0 ? 'FF2D6A4F' : 'FFB7094C' } };

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=crop_trading_history.xlsx');

  await workbook.xlsx.write(res);
  res.end();
};

import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: [true, 'Please add a payment amount'],
    min: [0.01, 'Payment amount must be greater than zero']
  },
  date: {
    type: Date,
    default: Date.now
  },
  transactionId: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  }
});

const LoanSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Please reference a customer']
  },
  principalAmount: {
    type: Number,
    required: [true, 'Please specify the principal amount'],
    min: [1, 'Principal must be at least 1']
  },
  interestType: {
    type: String,
    enum: ['Percentage', 'Flat'],
    default: 'Percentage'
  },
  interestRate: {
    type: Number,
    min: [0, 'Interest rate cannot be negative'],
    default: 0
  },
  flatInterestAmount: {
    type: Number,
    min: [0, 'Flat interest amount cannot be negative'],
    default: 0
  },
  startDate: {
    type: Date,
    required: [true, 'Please specify loan start date']
  },
  dueDate: {
    type: Date,
    required: [true, 'Please specify loan due date']
  },
  status: {
    type: String,
    enum: ['active', 'paid', 'overdue'],
    default: 'active'
  },
  payments: [PaymentSchema],
  notes: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Loan = mongoose.models.Loan || mongoose.model('Loan', LoanSchema);
export default Loan;

import mongoose from 'mongoose';

const LedgerSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['Debit', 'Credit'],
    required: [true, 'Please specify ledger entry type (Debit or Credit)']
  },
  amount: {
    type: Number,
    required: [true, 'Please add a transaction amount'],
    min: [0.01, 'Amount must be greater than zero']
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  reason: {
    type: String,
    required: [true, 'Please specify the transaction reason'],
    trim: true
  },
  refType: {
    type: String,
    enum: ['booking', 'payment', 'loan', 'crop_trade', 'manual'],
    default: 'manual'
  },
  refId: {
    type: mongoose.Schema.Types.ObjectId
  }
}, {
  timestamps: true
});

const Ledger = mongoose.models.Ledger || mongoose.model('Ledger', LedgerSchema);
export default Ledger;

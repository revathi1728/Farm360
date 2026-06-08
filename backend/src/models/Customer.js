import mongoose from 'mongoose';

const CustomerSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Please add a customer name'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Please add a customer phone number'],
    trim: true
  },
  village: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Ensure uniqueness of phone numbers inside a single farm workspace
CustomerSchema.index({ farmId: 1, phone: 1 }, { unique: true });

const Customer = mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
export default Customer;

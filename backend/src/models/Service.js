import mongoose from 'mongoose';

const ServiceSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  equipmentName: {
    type: String,
    required: [true, 'Please add an equipment model name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please specify an equipment category (e.g. Tractor, Rotavator)'],
    trim: true
  },
  defaultRate: {
    type: Number,
    required: [true, 'Please specify a default rate'],
    min: [0, 'Rate cannot be negative']
  },
  billingType: {
    type: String,
    enum: ['Per Hour', 'Per Acre', 'Per Trip', 'Fixed'],
    required: [true, 'Please specify a billing type (e.g. Per Hour, Per Acre)']
  },
  status: {
    type: String,
    enum: ['available', 'rented', 'maintenance'],
    default: 'available'
  }
}, {
  timestamps: true
});

const Service = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
export default Service;

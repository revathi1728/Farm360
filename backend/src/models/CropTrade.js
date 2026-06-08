import mongoose from 'mongoose';

const CropTradeSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    default: null
  },
  type: {
    type: String,
    enum: ['purchase', 'sale'],
    required: [true, 'Please specify trade type (purchase or sale)']
  },
  cropName: {
    type: String,
    enum: ['Cotton', 'Chilli', 'Maize', 'Paddy', 'Groundnut', 'Turmeric'],
    required: [true, 'Please specify the crop name']
  },
  quantity: {
    type: Number,
    required: [true, 'Please specify the crop quantity'],
    min: [0.01, 'Quantity must be greater than zero']
  },
  pricePerUnit: {
    type: Number,
    required: [true, 'Please specify the price per unit'],
    min: [0.01, 'Price per unit must be greater than zero']
  },
  totalPrice: {
    type: Number
  },
  dealerName: {
    type: String,
    required: [true, 'Please add a dealer name'],
    trim: true
  },
  dealerContact: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  },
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

// Calculate total price before saving
CropTradeSchema.pre('save', function(next) {
  this.totalPrice = Math.round(this.quantity * this.pricePerUnit * 100) / 100;
  next();
});

const CropTrade = mongoose.models.CropTrade || mongoose.model('CropTrade', CropTradeSchema);
export default CropTrade;

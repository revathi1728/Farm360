import mongoose from 'mongoose';

const FarmSchema = new mongoose.Schema({
  farmName: {
    type: String,
    required: [true, 'Please add a farm name'],
    trim: true
  },
  ownerName: {
    type: String,
    required: [true, 'Please add an owner name'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Please add a contact phone number'],
    unique: true,
    trim: true
  },
  village: {
    type: String,
    trim: true
  },
  district: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    trim: true
  },
  acresOwned: {
    type: Number,
    default: 0
  },
  subscriptionPlan: {
    type: String,
    enum: ['basic', 'premium', 'enterprise'],
    default: 'basic'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Farm = mongoose.models.Farm || mongoose.model('Farm', FarmSchema);
export default Farm;

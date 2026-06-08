import mongoose from 'mongoose';

const ServiceBookingSchema = new mongoose.Schema({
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
  equipmentIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  }],
  bookingDate: {
    type: Date,
    required: [true, 'Please add a booking creation date'],
    default: Date.now
  },
  workDate: {
    type: Date,
    required: [true, 'Please specify the scheduled date of work']
  },
  hours: {
    type: Number,
    default: 0
  },
  acres: {
    type: Number,
    default: 0
  },
  trips: {
    type: Number,
    default: 0
  },
  rate: {
    type: Number,
    required: [true, 'Please specify the billing rate']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Please specify the total service cost']
  },
  notes: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

const ServiceBooking = mongoose.models.ServiceBooking || mongoose.model('ServiceBooking', ServiceBookingSchema);
export default ServiceBooking;

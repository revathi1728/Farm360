import mongoose from 'mongoose';

const ServiceMaintenanceSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  equipmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
    index: true
  },
  maintenanceDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  description: {
    type: String,
    required: [true, 'Please add a maintenance description'],
    trim: true
  },
  cost: {
    type: Number,
    required: [true, 'Please add the maintenance cost'],
    min: [0, 'Cost cannot be negative']
  },
  performedBy: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

const ServiceMaintenance = mongoose.models.ServiceMaintenance || mongoose.model('ServiceMaintenance', ServiceMaintenanceSchema);
export default ServiceMaintenance;

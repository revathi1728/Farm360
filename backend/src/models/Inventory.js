import mongoose from 'mongoose';

const InventorySchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  itemName: {
    type: String,
    required: [true, 'Please add an inventory item name'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Seeds', 'Fertilizers', 'Pesticides', 'Spare Parts'],
    required: [true, 'Please specify an item category (e.g. Seeds, Fertilizers)']
  },
  stockQuantity: {
    type: Number,
    required: [true, 'Please add a starting stock quantity'],
    min: [0, 'Stock cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Please specify stock measurement unit (e.g. kg, bags, bottles)'],
    trim: true
  },
  lowStockThreshold: {
    type: Number,
    default: 5
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', InventorySchema);
export default Inventory;

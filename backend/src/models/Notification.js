import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: false,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please add a notification title'],
    trim: true
  },
  message: {
    type: String,
    required: [true, 'Please add a notification message'],
    trim: true
  },
  type: {
    type: String,
    enum: ['loan_due', 'booking_alert', 'inventory_alert', 'system'],
    required: [true, 'Please specify the notification type']
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
export default Notification;

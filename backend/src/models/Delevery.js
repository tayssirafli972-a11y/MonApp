const mongoose = require('mongoose');

const deliveryEventSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true,
    enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'failed'],
  },
  message: String,
  location: {
    lat: Number,
    lng: Number,
  },
}, { timestamps: true });

const deliverySchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true,
  },
  agent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryAgent',
    default: null,
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'failed'],
    default: 'pending',
  },
  address: { type: String, required: true },
  recipientName: { type: String, required: true },
  recipientPhone: { type: String, default: null },
  location: {
    lat: Number,
    lng: Number,
  },
  estimatedDelivery: { type: Date, default: () => new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
  deliveredAt: { type: Date, default: null },
  notes: { type: String, default: null },
  events: [deliveryEventSchema],
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
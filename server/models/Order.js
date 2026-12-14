import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderCode: { type: String, required: true },
    customerName: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    items: { type: Array, required: true },
    totalAmount: { type: Number, required: true },
    deliveryAddress: { type: String, required: true },
    deliveryWindow: { type: String, default: 'Deliver Now (30–40 min)' },
    paymentMethod: { type: String, default: 'UPI / Online' },
    status: { type: String, default: 'Confirmed' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
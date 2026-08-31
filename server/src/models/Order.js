import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  price: Number,
  quantity: { type: Number, default: 1, min: 1 },
});

const addressSchema = new mongoose.Schema(
  {
    name: String,
    line1: String,
    city: String,
    postal: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    status: { type: String, enum: ['paid', 'shipped', 'delivered'], default: 'paid' },
    address: addressSchema,
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);

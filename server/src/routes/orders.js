import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { items, address } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }
    const shipping = address || {};
    if (!shipping.name || !shipping.line1 || !shipping.city || !shipping.postal) {
      return res.status(400).json({ message: 'Complete the shipping address before placing the order' });
    }
    let total = 0;
    const resolved = [];
    for (const it of items) {
      const product = await Product.findById(it.product);
      if (!product) return res.status(404).json({ message: `Product ${it.product} not found` });
      const qty = Math.max(1, Number(it.quantity) || 1);
      if (product.stock < qty) {
        return res.status(409).json({ message: `Only ${product.stock} left of ${product.name}` });
      }
      product.stock -= qty;
      await product.save();
      total += product.price * qty;
      resolved.push({ product: product._id, name: product.name, price: product.price, quantity: qty });
    }
    const order = await Order.create({
      user: req.user.id,
      items: resolved,
      total,
      status: 'paid',
      address: {
        name: shipping.name,
        line1: shipping.line1,
        city: shipping.city,
        postal: shipping.postal,
      },
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/mine', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;

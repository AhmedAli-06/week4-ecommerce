import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Review from './models/Review.js';

export async function seedData() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const hash = await bcrypt.hash('Demo1234!', 10);
  const admin = await User.findOneAndUpdate(
    { email: 'demo@demo.com' },
    { name: 'Demo Admin', email: 'demo@demo.com', password: hash, role: 'admin' },
    { upsert: true, new: true }
  );
  const shopper = await User.findOneAndUpdate(
    { email: 'sam@demo.com' },
    { name: 'Sam Reyes', email: 'sam@demo.com', password: hash, role: 'user' },
    { upsert: true, new: true }
  );

  const products = await Product.insertMany([
    { name: 'Linen Throw Blanket', description: 'Stonewashed linen, generously sized for a sofa.', price: 64, image: '', stock: 30, category: 'home' },
    { name: 'Ceramic Pour-Over', description: 'Hand-glazed dripper for a clean cup.', price: 38, image: '', stock: 45, category: 'kitchen' },
    { name: 'Walnut Desk Tray', description: 'Catch-all tray in solid walnut.', price: 52, image: '', stock: 20, category: 'home' },
    { name: 'Merino Crew Sweater', description: 'Soft, breathable, year-round weight.', price: 96, image: '', stock: 18, category: 'apparel' },
    { name: 'Brass Bookends', description: 'A pair, weighted for tall stacks.', price: 44, image: '', stock: 25, category: 'home' },
    { name: 'Travel Tumbler', description: 'Keeps drinks cold for hours.', price: 29, image: '', stock: 60, category: 'kitchen' },
  ]);
  await Review.insertMany([
    { product: products[0]._id, user: shopper._id, rating: 5, comment: 'Thicker than I expected. Happy with it.' },
    { product: products[1]._id, user: admin._id, rating: 4, comment: 'Good dripper, slow pour is the point.' },
    { product: products[3]._id, user: shopper._id, rating: 4 },
  ]);

  console.log('[seed] Demo admin, shopper, 6 products and 3 reviews ready (demo@demo.com / Demo1234!)');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB()
    .then(() => seedData())
    .then(() => process.exit(0))
    .catch((e) => { console.error(e); process.exit(1); });
}

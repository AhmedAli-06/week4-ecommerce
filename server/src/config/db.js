import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import dotenv from 'dotenv';

dotenv.config();

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (uri) {
    await mongoose.connect(uri);
    console.log('[db] Connected to MongoDB at', uri);
    return;
  }
  memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(memoryServer.getUri());
  console.log('[db] Connected to in-memory MongoDB');
}

export async function closeDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

// Use public DNS servers (Cloudflare, Google) to find the Atlas cluster
dns.setServers(['1.1.1.1', '8.8.8.8']);

export const connectDB = async () => {
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected');
};
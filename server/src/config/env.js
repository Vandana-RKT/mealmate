import 'dotenv/config';

if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is missing. Add it to server/.env');
}

export const env = {
  port: process.env.PORT || 5001,
  mongoUri: process.env.MONGO_URI,
};

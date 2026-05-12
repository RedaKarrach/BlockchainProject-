import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI ?? "mongodb://mongodb:27017/chainsop";

export async function connectDb() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  return client.db();
}

import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/chainsop";
let client: MongoClient | null = null;

export async function getDb() {
  if (!client) {
    client = new MongoClient(mongoUri);
    await client.connect();
  }

  return client.db();
}

export async function tryGetDb() {
  try {
    return await getDb();
  } catch (error) {
    console.warn("Mongo connection failed", error);
    return null;
  }
}

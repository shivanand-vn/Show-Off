import { config } from "../config/index.js";
import { IDatabase } from "./IDatabase.js";
import { MongoDatabase } from "./mongo/MongoDatabase.js";

// Database Factory: currently MongoDB, easily swappable with FirestoreDatabase
export const db: IDatabase = new MongoDatabase(config.mongoUri);

export * from "./IDatabase.js";

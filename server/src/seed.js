import "dotenv/config";
import mongoose from "mongoose";
import { Incident } from "./model.js";
import { demoIncidents } from "./demo-data.js";

try {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  if (await Incident.countDocuments()) {
    console.log("Seed skipped: incidents already exist. No data was changed.");
  } else {
    await Incident.insertMany(demoIncidents());
    console.log("Created 7 sample incidents.");
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

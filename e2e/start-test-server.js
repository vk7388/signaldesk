import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import { createApp } from "../server/src/app.js";
import { mongoRepository } from "../server/src/repository.js";
import { Incident } from "../server/src/model.js";
import { demoIncidents } from "../server/src/demo-data.js";
await mongoose.connect(
  process.env.MONGODB_TEST_URI || "mongodb://127.0.0.1:27017",
  { dbName: "signaldesk_e2e_" + randomBytes(6).toString("hex") },
);
await Incident.insertMany(demoIncidents());
const server = createApp(mongoRepository).listen(4001);
const shutdown = () =>
  server.close(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    process.exit(0);
  });
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { mongoRepository } from "./repository.js";

const port = Number(process.env.PORT || 4000);
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error(
    "MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.",
  );
  process.exit(1);
}
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const server = createApp(mongoRepository).listen(
    port,
    process.env.HOST || "127.0.0.1",
    () => console.log("SignalDesk listening on http://localhost:" + port),
  );
  const shutdown = () =>
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}

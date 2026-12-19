import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { randomBytes } from "node:crypto";
import { createApp } from "../src/app.js";
import { mongoRepository } from "../src/repository.js";
import { Incident } from "../src/model.js";

const dbName = "signaldesk_test_" + randomBytes(6).toString("hex");
const uri = process.env.MONGODB_TEST_URI || "mongodb://127.0.0.1:27017";
const api = request(createApp(mongoRepository));
let connected = false;
before(async () => {
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  connected = true;
  await Incident.init();
});
after(async () => {
  if (connected) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test("MongoDB lifecycle: persist, update, concurrent conflict, reopen, delete", async () => {
  const input = {
    title: "Database query slowdown",
    service: "Database",
    severity: "Critical",
    owner: "Neel",
    description: "Database queries exceed the normal duration.",
  };
  const created = (await api.post("/api/incidents").send(input).expect(201))
    .body;
  const id = created._id;
  const url = "/api/incidents/" + id;
  // Inspect the stored document independently of the Express response.
  assert.equal((await Incident.findById(id).lean()).title, input.title);
  const competing = await Promise.all([
    api.post(url + "/notes").send({ note: "Observation one", version: 0 }),
    api.post(url + "/notes").send({ note: "Observation two", version: 0 }),
  ]);
  assert.deepEqual(competing.map((r) => r.status).sort(), [200, 409]);
  const stored = await Incident.findById(id).lean();
  assert.equal(stored.version, 1);
  assert.equal(stored.events.length, 2);
  await api
    .put(url)
    .send({ ...input, owner: "Maya", version: 1 })
    .expect(200);
  assert.equal((await Incident.findById(id)).owner, "Maya");
  await mongoose.disconnect();
  connected = false;
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  connected = true;
  assert.equal((await api.get(url).expect(200)).body.owner, "Maya");
  await api
    .patch(url + "/status")
    .send({ status: "Resolved", note: "Verified recovery", version: 2 })
    .expect(200);
  assert.ok((await Incident.findById(id)).resolvedAt);
  await api
    .patch(url + "/status")
    .send({ status: "Open", note: "Regression surfaced", version: 3 })
    .expect(200);
  assert.equal((await Incident.findById(id)).resolvedAt, null);
  await api.delete(url + "?version=4").expect(409);
  await api
    .patch(url + "/status")
    .send({ status: "Resolved", note: "Regression fixed", version: 4 })
    .expect(200);
  await api.delete(url + "?version=5").expect(204);
  assert.equal(await Incident.findById(id), null);
});

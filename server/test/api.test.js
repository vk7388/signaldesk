import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { memoryRepository } from "./memory-repository.js";

let api;
const payload = {
  title: "API error rate increasing",
  description: "Requests intermittently return 500 errors.",
  service: "Gateway",
  severity: "High",
  owner: "Unassigned",
};
beforeEach(() => {
  api = request(createApp(memoryRepository()));
});
const create = async () =>
  (await api.post("/api/incidents").send(payload).expect(201)).body;

test("health and empty incident list", async () => {
  await api.get("/api/health").expect(200, { status: "ok" });
  await api.get("/api/incidents").expect(200, []);
});
test("creates an incident and retrieves it with initial history", async () => {
  const item = await create();
  assert.equal(item.status, "Open");
  assert.equal(item.version, 0);
  assert.equal(item.events[0].type, "created");
  const result = await api.get("/api/incidents/" + item._id).expect(200);
  assert.equal(result.body.title, payload.title);
  assert.equal((await api.get("/api/incidents")).body.length, 1);
});
test("rejects invalid title, severity and missing fields", async () => {
  for (const bad of [
    { ...payload, title: "a" },
    { ...payload, severity: "urgent" },
    { ...payload, description: "" },
    {},
  ]) {
    const result = await api.post("/api/incidents").send(bad).expect(400);
    assert.ok(result.body.error);
  }
});
test("rejects malformed JSON, invalid IDs, missing incidents and unknown routes", async () => {
  await api
    .post("/api/incidents")
    .set("Content-Type", "application/json")
    .send("{bad")
    .expect(400);
  await api.get("/api/incidents/invalid").expect(400);
  await api.get("/api/incidents/000000000000000000000000").expect(404);
  await api.get("/api/unknown").expect(404);
});
test("edits fields, records history, and rejects stale version", async () => {
  const item = await create();
  const edited = await api
    .put("/api/incidents/" + item._id)
    .send({ ...payload, owner: "Maya", version: 0 })
    .expect(200);
  assert.equal(edited.body.owner, "Maya");
  assert.equal(edited.body.events.at(-1).type, "edited");
  await api
    .put("/api/incidents/" + item._id)
    .send({ ...payload, version: 0 })
    .expect(409);
});
test("allows valid workflow transitions and prevents invalid transitions", async () => {
  const item = await create();
  const url = "/api/incidents/" + item._id + "/status";
  await api
    .patch(url)
    .send({ status: "Monitoring", note: "Premature", version: 0 })
    .expect(409);
  await api
    .patch(url)
    .send({ status: "Investigating", note: "x", version: 0 })
    .expect(400);
  await api
    .patch(url)
    .send({ status: "Investigating", note: "Inspect logs", version: 0 })
    .expect(200);
  await api
    .patch(url)
    .send({ status: "Monitoring", note: "Fix deployed", version: 1 })
    .expect(200);
  const resolved = await api
    .patch(url)
    .send({ status: "Resolved", note: "Verified", version: 2 })
    .expect(200);
  assert.ok(resolved.body.resolvedAt);
  assert.equal(resolved.body.events.length, 4);
  const reopened = await api
    .patch(url)
    .send({ status: "Open", note: "Issue returned", version: 3 })
    .expect(200);
  assert.equal(reopened.body.resolvedAt, null);
});
test("adds notes and rejects empty notes or missing versions", async () => {
  const item = await create();
  const url = "/api/incidents/" + item._id + "/notes";
  await api.post(url).send({ note: " ", version: 0 }).expect(400);
  await api.post(url).send({ note: "New observation" }).expect(400);
  const result = await api
    .post(url)
    .send({ note: "New observation", version: 0 })
    .expect(200);
  assert.equal(result.body.events.at(-1).message, "New observation");
});
test("deletes only resolved incidents with current version", async () => {
  const item = await create();
  const url = "/api/incidents/" + item._id;
  await api.delete(url + "?version=0").expect(409);
  await api
    .patch(url + "/status")
    .send({ status: "Resolved", note: "Closed", version: 0 })
    .expect(200);
  await api.delete(url + "?version=0").expect(409);
  await api.delete(url).expect(400);
  await api.delete(url + "?version=1").expect(204);
  await api.get(url).expect(404);
});

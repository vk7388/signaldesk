import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  HttpError,
  incidentInput,
  requireVersion,
  requireQueryVersion,
  changeStatus,
  addNote,
} from "./domain.js";

const dist = fileURLToPath(new URL("../../client/dist", import.meta.url));
const isId = (id) => /^[a-f\d]{24}$/i.test(id);

export function createApp(repository) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(express.json({ limit: "16kb" }));

  const router = express.Router();
  router.get("/health", (req, res) => res.json({ status: "ok" }));
  router.get("/incidents", async (req, res) =>
    res.json(await repository.list()),
  );
  router.param("id", (req, res, next, id) => {
    if (!isId(id)) return next(new HttpError(400, "Invalid incident ID."));
    next();
  });
  const find = async (id) => {
    const incident = await repository.get(id);
    if (!incident) throw new HttpError(404, "Incident not found.");
    return incident;
  };
  const update = async (req, version, fields, event) => {
    const result = await repository.update(
      req.params.id,
      version,
      fields,
      event,
    );
    if (!result)
      throw new HttpError(409, "Incident changed. Refresh and try again.");
    return result;
  };

  router.post("/incidents", async (req, res) => {
    const data = incidentInput(req.body);
    const incident = await repository.create({
      ...data,
      status: "Open",
      version: 0,
      resolvedAt: null,
      events: [
        { type: "created", message: "Incident reported", at: new Date() },
      ],
    });
    res.status(201).json(incident);
  });
  router.get("/incidents/:id", async (req, res) =>
    res.json(await find(req.params.id)),
  );
  router.put("/incidents/:id", async (req, res) => {
    await find(req.params.id);
    const fields = incidentInput(req.body);
    res.json(
      await update(req, requireVersion(req.body), fields, {
        type: "edited",
        message: "Incident details updated",
        at: new Date(),
      }),
    );
  });
  router.patch("/incidents/:id/status", async (req, res) => {
    const incident = await find(req.params.id);
    const version = requireVersion(req.body);
    if (version !== incident.version)
      throw new HttpError(409, "Incident changed. Refresh and try again.");
    const { event, ...fields } = changeStatus(incident, req.body);
    res.json(await update(req, version, fields, event));
  });
  router.post("/incidents/:id/notes", async (req, res) => {
    await find(req.params.id);
    res.json(
      await update(req, requireVersion(req.body), {}, addNote(req.body)),
    );
  });
  router.delete("/incidents/:id", async (req, res) => {
    const incident = await find(req.params.id);
    const version = requireQueryVersion(req.query.version);
    if (incident.status !== "Resolved")
      throw new HttpError(409, "Only resolved incidents can be deleted.");
    if (!(await repository.remove(req.params.id, version)))
      throw new HttpError(409, "Incident changed. Refresh and try again.");
    res.status(204).end();
  });
  app.use("/api", router);
  app.use("/api", (req, res, next) =>
    next(new HttpError(404, "API route not found.")),
  );
  app.use(express.static(dist));
  app.get("/", (req, res) => res.sendFile(path.join(dist, "index.html")));
  app.use((err, req, res, next) => {
    const status =
      err.status >= 400 && err.status < 600
        ? err.status
        : err.name === "ValidationError"
          ? 400
          : 500;
    if (status >= 500) console.error(err);
    res.status(status).json({
      error:
        status >= 500
          ? "Unexpected server error."
          : err.type === "entity.parse.failed"
            ? "Malformed JSON."
            : err instanceof HttpError
              ? err.message
              : err.name === "ValidationError"
                ? "Incident data failed validation."
                : status === 413
                  ? "Request body is too large."
                  : "Invalid request.",
    });
  });
  return app;
}

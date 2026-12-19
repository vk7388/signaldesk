export const STATUSES = ["Open", "Investigating", "Monitoring", "Resolved"];
export const SEVERITIES = ["Critical", "High", "Medium", "Low"];
export const TRANSITIONS = {
  Open: ["Investigating", "Resolved"],
  Investigating: ["Monitoring", "Resolved"],
  Monitoring: ["Investigating", "Resolved"],
  Resolved: ["Open"],
};

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function string(value, label, min, max) {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.trim().length > max
  ) {
    throw new HttpError(
      400,
      label + " must contain " + min + "–" + max + " characters.",
    );
  }
  return value.trim();
}

function requireObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new HttpError(400, "Invalid request body.");
}

export function incidentInput(body = {}) {
  requireObject(body);
  const { title, service, description, severity, owner = "Unassigned" } = body;
  if (!SEVERITIES.includes(severity))
    throw new HttpError(400, "Choose a valid severity.");
  return {
    title: string(title, "Title", 5, 100),
    service: string(service, "Service", 2, 50),
    description: string(description, "Description", 10, 1000),
    owner: string(owner, "Owner", 2, 50),
    severity,
  };
}

export function requireVersion(body) {
  requireObject(body);
  if (!Number.isSafeInteger(body.version) || body.version < 0)
    throw new HttpError(400, "A valid incident version is required.");
  return body.version;
}

export function requireQueryVersion(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value))
    throw new HttpError(400, "A valid incident version is required.");
  return requireVersion({ version: Number(value) });
}

export function changeStatus(incident, body) {
  requireObject(body);
  const next = body.status;
  if (!STATUSES.includes(next))
    throw new HttpError(400, "Choose a valid incident status.");
  if (!TRANSITIONS[incident.status]?.includes(next))
    throw new HttpError(409, "That status transition is not allowed.");
  const note = string(body.note, "Handoff note", 3, 500);
  return {
    status: next,
    resolvedAt: next === "Resolved" ? new Date() : null,
    event: {
      type: "status",
      message: incident.status + " → " + next + ": " + note,
      at: new Date(),
    },
  };
}

export function addNote(body) {
  requireObject(body);
  return {
    type: "note",
    message: string(body.note, "Note", 3, 500),
    at: new Date(),
  };
}

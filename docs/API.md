# REST API reference

Base URL: `http://localhost:4000/api`. The development frontend uses a same-origin Vite proxy.

## Incident schema

| Field | Type | Constraint |
|---|---|---|
| _id | ObjectId | MongoDB-generated |
| title | string | 5–100 trimmed characters |
| service | string | 2–50 characters |
| description | string | 10–1000 characters |
| severity | enum | Critical, High, Medium, Low |
| status | enum | Open, Investigating, Monitoring, Resolved |
| owner | string | 2–50 characters; default Unassigned |
| version | integer | Starts at 0; increments on every update |
| events | array | type, message and timestamp |
| createdAt, updatedAt | ISO date | Automatically maintained |
| resolvedAt | ISO date or null | Set at resolution; cleared at reopening |

## Create

POST `/incidents` returns 201.

```json
{
  "title": "Checkout errors in production",
  "service": "Payments",
  "description": "Checkout requests return intermittent errors.",
  "severity": "Critical",
  "owner": "Unassigned"
}
```

Use the returned `_id` for further requests. `status`, `version`, `resolvedAt` and `events` are server-controlled.

## Edit

PUT `/incidents/:id` returns 200. Send the complete editable fields above and the current `version` returned by the server. The server appends an edited event. Versions are nonnegative safe integers. Severity values are case-sensitive.

## Transition

PATCH `/incidents/:id/status` returns 200:

```json
{
  "status": "Investigating",
  "note": "Checking upstream gateway logs",
  "version": 0
}
```

Transitions follow the lifecycle. Notes must contain 3–500 trimmed characters. Use the newest version from the response for future changes.

## Add note

POST `/incidents/:id/notes` returns 200:

```json
{
  "note": "The new retry policy reduced errors.",
  "version": 1
}
```

## Delete

DELETE `/incidents/:id?version=2` returns 204 when the incident is resolved and the recorded version matches. Use the actual latest version, not the example number. The query value must contain decimal digits only, represent a nonnegative safe integer, and appear only once.

## Errors

```json
{"error":"Incident changed. Refresh and try again."}
```

400 = invalid input/identifier; 404 = not found; 409 = prohibited transition or stale version (unknown/missing status is 400); 413 = body too large; 500 = unexpected error. Refresh the incident before retrying a conflict.

## Why atomic updates?

The repository's findOneAndUpdate filter includes both the document ID and the version. Only one concurrent write can match the original version. Updating fields, appending the event and incrementing the version occur in a single operation; the losing request gets 409 rather than an overwritten history.

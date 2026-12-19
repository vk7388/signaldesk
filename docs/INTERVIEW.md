# Interview preparation: explain SignalDesk in your own words

Use this guide to understand the implementation before presenting it. Do not memorize claims about work or tools you have not personally performed.

## 60-second overview

SignalDesk is a MERN application for incident tracking. Small cloud operations teams often spread incident context across messages and spreadsheets, making it hard to know what is critical and who owns recovery. SignalDesk gives them a dashboard, priority queue, incident lifecycle and handoff notes.

The React client calls Express REST endpoints through a shared fetch wrapper. Express validates input and lifecycle transitions, then calls a repository backed by Mongoose and MongoDB. Incident documents embed their timeline so changes and history happen atomically. A version field guards against stale updates. The project includes API tests, an actual MongoDB integration test, and browser tests.

## Request flow (explain with a real example)

1. An operator clicks **New incident** and completes IncidentForm.
2. The React state holds the form data. App calls api.create, which makes a POST request.
3. Express parses JSON, calls incidentInput and rejects invalid fields.
4. The repository uses Incident.create with the validated fields and the initial activity event.
5. MongoDB stores the document and returns it through Mongoose.
6. Express sends HTTP 201 with the new record.
7. React replaces its local incident list and recalculates dashboard metrics.

## Key questions

- **Why MongoDB?** Incident documents include a flexible activity array. Keeping the state and events together supports atomic updates within one document. It avoids a join for this small bounded use case.
- **What is the repository pattern?** A module that isolates data access from HTTP routes. Tests can substitute an in-memory implementation so they validate route behavior independently of database availability.
- **How did you prevent stale writes?** A version integer starts at zero. Every change submits the latest version. MongoDB matches both _id and version, updates fields, pushes an event and increments the version. If another request already changed it, the filter fails and returns 409.
- **Why server-side validation?** Browser checks improve UX but can be bypassed. The API validates input and allowed transitions, and Mongoose adds schema-level checks.
- **How does filtering work?** React derives a filtered array from the canonical item list and the selected status, severity and query; priority sorting places unresolved incidents first by severity.
- **Why not authentication?** The assessment asks for a small functional app. It is a local-only, single-workspace prototype. Authentication and authorization are necessary before a shared public deployment.
- **How does the app handle errors?** Express centralizes errors into a consistent JSON shape. React displays the error and gives operators a refresh path, including version conflicts.
- **How do tests differ?** Supertest covers endpoints with an in-memory repository, Mongo integration directly confirms persistence, versions and updates, and Playwright tests the UI in a browser using a real isolated database.
- **Why use status transitions?** They guide operators through recovery and prevent nonsensical transitions (e.g. Open directly to Monitoring). Every transition requires a handoff note.
- **What would you add next?** Role-based access, webhooks, server-side pagination, incident notifications, dedicated audit storage and deployment monitoring.

## Things to try yourself

Create a record, edit owner, add a note, move to Investigating and then Resolved, reopen it, and resolve/delete it. Refresh the browser to confirm persistence. Open two tabs with the same incident and change it in one: the stale version in the second should receive a conflict until refreshed.

Review the actual Code0 activity log and accurately explain your own contributions.

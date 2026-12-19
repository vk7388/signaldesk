# Demonstration guide

## 90-second walkthrough

1. Start MongoDB, run `npm run seed` (if empty), then `npm run dev`.
2. Dashboard: show the incident counts and active severity breakdown. Click Critical active to filter the queue.
3. Click New incident, report an example issue and assign an owner.
4. Open the incident detail panel, edit the owner and add an investigation note.
5. Change from Open to Investigating, providing a handoff note.
6. Confirm recovery by moving to Resolved. Show the activity timeline and updated counters.
7. Refresh the browser and show the record still exists in MongoDB.
8. Search or filter the resolved view; demonstrate guarded deletion on the sample record.

The incident records shown are fictional examples.

## Verified screenshots

### Dashboard
![Dashboard](dashboard.png)

### Status management and timeline
![Incident detail](incident-detail.png)

### Report a new incident
![Incident form](new-incident.png)

### Responsive mobile display
<img src="mobile.png" width="390" alt="SignalDesk mobile responsive dashboard">

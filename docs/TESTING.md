# Verification and debugging

## Executed 19 December 2026

Environment: Node.js 24, MongoDB Community 7.0.14, Chromium via Playwright. MongoDB was run locally inside the test environment with a dedicated working database. The final browser screenshots were captured from the real Express/MongoDB application, with synthetic seeded records.

| Verification command | Scope | Final result |
|---|---|---|
| npm test | 8 automated API tests | **8 passed** |
| npm run test:mongo | Actual MongoDB lifecycle including two competing writes and reconnect | **1 passed** |
| npm run build | Production React bundle | **Passed** |
| npm run test:e2e | Full browser lifecycle and responsive search/navigation | **2 passed** |

**Total: 11 automated tests passed**, plus the production build. Test counts represent test cases, not individual assertions.

### API coverage

- Health endpoint and empty collection.
- Creation, retrieval, state defaults and initial history.
- Rejection of invalid title, severity and missing fields.
- Malformed JSON, invalid IDs, missing records and unknown routes.
- Editing with current version and stale edit rejection.
- Valid and invalid status transitions, mandatory handoff notes, resolution and reopening.
- Notes and version validation.
- Guarded deletion and stale version rejection.

### MongoDB integration

The test independently reads stored documents using Mongoose. It confirms initial field values, rejects one of two simultaneously submitted updates with HTTP 409, verifies the history length and version, verifies editing, disconnects and reconnects to prove persistence, verifies resolvedAt on resolution and reopening, then deletes and confirms the record is absent. It uses an isolated random database and cleans up afterward.

### End-to-end

The first browser test exercises creation, editing, adding a note, investigation, resolution, resolved-view filtering, persistence after reload and deletion. The second checks a 390-pixel-wide viewport, navigation, search and empty-state recovery.

## Debugging record

| Observed problem | Diagnosis | Resolution |
|---|---|---|
| Initial Vite build failed during CSS import resolution | Unnecessary CSS import | Removed unused import; production build passed. |
| First MongoDB process could not start or was inaccessible across test command environments | Local test environment socket/filesystem and process isolation | Ran MongoDB and the integration workflow within one local test session, with a dedicated database directory; verified real DB operations. |
| Installed Chromium wrapper had no underlying executable; browser CDN download denied | Browser runtime environment limitation | Used a temporary Chromium package from the npm registry for local Playwright verification. The application does not depend on this temporary package. |
| Browser test timed out on the severity selector | Implicit label included option text | Added explicit accessible names for Severity and Move to; reran both browser tests successfully. |
| Narrow-screen table needed horizontal scrolling | Desktop columns were too wide for the mobile viewport | Styled the list as three-column mobile cards; recaptured UI and reran responsive test. |

## Reproduce

Follow README setup. Run npm test and npm run test:mongo after MongoDB starts. Run npm run build before npm run test:e2e. Install Playwright's supported Chromium via npx playwright install chromium. Optional CHROMIUM_PATH allows an existing compatible Chromium executable. Automated test logs are included in the evidence file.

## Remaining limitations

No authentication, authorization, organization isolation or public deployment. The data set is intentionally small, list filtering is client-side, timestamps use browser locale and activity events are embedded rather than stored in a separate append-only audit collection. The public GitHub repository runs CI on pushes and pull requests. See the [Code0 activity log](CODE0.md) for the actual reviews and follow-up decisions.


## Code0-informed follow-up — 19 December 2026

After reviewing Code0 findings, the API now validates body shape, status values and safe-integer versions consistently and rejects ambiguous DELETE query parameters. Generic schema validation responses avoid exposing internal error details.

| Verification | Follow-up result |
|---|---|
| npm test | **12 passed, 0 failed** (original 8 plus 4 regression cases) |
| npm run build | **Passed** |
| Real MongoDB / Playwright | Baseline results above; not rerun locally for this follow-up. CI is configured to run them again. |

The new tests verify malformed status requests, invalid edit fields and versions, nondecimal/ambiguous DELETE versions, and competing edits with one success and one conflict. The concurrent edit test uses the memory repository; the original real MongoDB integration test is the separate database-level concurrency check. See [Code0 activity log](CODE0.md) and [current CI](https://github.com/vk7388/signaldesk/actions).

# Code0 development experience — 19 December 2026

The initial SignalDesk implementation was assisted by ChatGPT. During the follow-up development and verification, Vedant ran four actual review prompts in the **Frigga Code0 (CodeZero) VS Code extension** using the **OpenRouter / Auto (free)** provider and Code-Zero agent. Copilot CLI initially failed to initialize inside Code0; switching providers enabled the reviews. The extension was used for understanding, reviewing and identifying improvements rather than generating the initial application.

[Code0 marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0) · [Screenshot of the architecture review](code0-architecture.webp)

The prompts and summaries below are based on the actual returned responses. ChatGPT assisted with the subsequent source inspection, implementation and test execution. Candidate review and local verification remain important; these are not claims that the candidate personally performed every automated check.

## 1. Application architecture and data flow

**Prompt:** Analyze the SignalDesk project. Explain its MERN architecture, frontend components, backend APIs, MongoDB schema and complete data flow with file references. Do not modify any files.

**Code0 contribution:** Explained the React dashboard, form and detail components, fetch wrapper, Express routes, domain layer, Mongoose model and repository. Traced create, list, edit, notes, status transitions and deletion, including the optimistic-locking mechanism.

**Verification and outcome:** Cross-checked client/src/api.js, App.jsx, IncidentForm.jsx, IncidentDetail.jsx and server/src/app.js, domain.js, model.js and repository.js against the explanation. Corrected the detail component filename from the response's shorthand Detail.jsx to IncidentDetail.jsx. The architecture review supported the existing separation of concerns; no architectural rewrite was needed.

## 2. API validation and error handling

**Prompt:** Review server/src/app.js and domain.js. Analyze API validation, HTTP status codes, error handling and incident status transitions. Identify potential issues and explain your findings with file references. Do not modify files.

**Code0 contribution:** Flagged inconsistent body validation, duplicate version checks, DELETE query parsing, potentially exposed schema errors and the duplicated UI/server transition map.

**Verification and outcome:** Source inspection confirmed the duplicate version parsing and ambiguous DELETE coercion; for example, Number("0x1") equals 1. The review also helped identify missing or unknown status values returning a conflict rather than an input error. The follow-up changes centralize body and version validation, require a decimal nonnegative safe integer for DELETE, distinguish invalid status input (400) from prohibited transitions (409), avoid redundant version checks and return generic schema/other unexpected client errors. Tests verify these cases. Strict case-sensitive severity enums and the existence check before PUT were retained intentionally: the former is an explicit API contract, the latter distinguishes a missing incident (404) from a stale write (409).

## 3. MongoDB integration and concurrency

**Prompt:** Review the MongoDB schema, database repository, indexes and atomic updates. Explain how SignalDesk prevents conflicting incident updates and maintains data consistency. Identify limitations with file references.

**Code0 contribution:** Explained the explicit version field, findOneAndUpdate({_id, version}), and atomic $set, $inc and $push operations; noted single-document scope and contention-related 409 responses.

**Verification and outcome:** Read server/src/model.js, repository.js, app.js and the real-database integration test. Confirmed the original test submits competing notes and independently reads stored version and event count. Corrected three review details: malformed/missing versions are 400, not 409; the status/createdAt index is defined but the current list query is not a server-side status filter; embedded events are an activity history, not immutable event sourcing or a complete audit trail. No unnecessary distributed transaction or schema change was made. A new in-memory API race test checks competing edits; the existing real MongoDB race test remains the database-level verification.

## 4. Automated testing and quality assurance

**Prompt:** Review the API tests, MongoDB integration tests and Playwright end-to-end tests. Explain the workflows covered, expected results, edge cases and missing test scenarios. Recommend improvements without modifying files.

**Code0 contribution:** Mapped the eight original API tests, the MongoDB integration test and two Playwright workflows. Suggested extra malformed-input, version, edit-boundary and concurrency regressions plus future UI error-state coverage.

**Verification and outcome:** Inspected server/test/api.test.js, mongo.integration.js, e2e/workflow.spec.js and playwright.config.js. Added four API regression tests: malformed status and invalid versions; invalid edit fields and versions; ambiguous DELETE query values; and competing edits with exactly one successful update and event append. Ran npm test (12/12 passed) and npm run build (passed) after the changes. Previous baseline included a passing real MongoDB integration test and two passing browser tests; those were not rerun locally in this follow-up. The GitHub Actions workflow is configured to rerun all suites for the updated code.

## Remaining limitations

- Code0 reviewed the initial code without modifying files. Subsequent implementation and test execution were ChatGPT-assisted; the review findings guided the changes.
- No authenticated actors, immutable audit log, cross-document transactions, server-side pagination or public deployment. These are documented scope choices.
- Further test opportunities include a real MongoDB status-transition race, browser conflict/error states, and additional filter and sorting assertions.
- Candidate should inspect the changed files, run the tests in their own environment, and understand why the version filter prevents lost updates before the interview.

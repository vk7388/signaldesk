# Mandatory Code0 activities — completion worksheet

**Status: not yet executed in Code0.** ChatGPT assisted with the initial code and verified the application in a terminal environment. The Code0 extension requires a VS Code environment and may require an account/login. Do not describe the proposed tasks below as performed until you actually use the extension, check its suggestions, and record what happened.

## Quick procedure

1. Open the extracted project in VS Code.
2. In Extensions (Ctrl+Shift+X), search for the exact extension ID `frigga.code0` or open https://marketplace.visualstudio.com/items?itemName=frigga.code0 and install it. Complete any sign-in required by the extension directly.
3. Use the extension's available interaction interface to run the four tasks below. Read every proposed change and retain only changes you understand.
4. Run the listed verification commands and inspect the code changes using Git diff.
5. Replace the README's AI development section with the actual results, including the tool, your independent checks, and the outcome. A truthful "no code change needed" is fine if that is what happened.

| # | Specific development activity | Suggested prompt (not yet run) | Independent verification |
| --- | --- | --- | --- |
| 1 | Application understanding | Explain how a React status action flows through the fetch wrapper, Express domain rules, repository and MongoDB. Identify the source files and any race condition. | Trace App, IncidentDetail, api, app, domain and repository; explain why the two writes cannot both match the same version. |
| 2 | API validation and error handling | Review the Express routes and domain validation. Identify a realistic malformed request and suggest one additional regression test. | Inspect suggested diff; run npm test; verify error code and payload. |
| 3 | Database integration | Review the Mongoose schema and repository updates. Recommend a test or improvement for concurrent stale writes and event history consistency. | Run npm run test:mongo; inspect stored record and versions. |
| 4 | Frontend testing/refactoring | Review IncidentForm and IncidentDetail for accessibility or failure-state handling; propose one small improvement or browser assertion. | Inspect changes, run npm run build and npm run test:e2e, then test the affected workflow. |

## Record actual evidence

For each executed activity, fill in these fields with factual information. Include date, actual prompt, summary of response, files changed (or no change), independent verification command and result, and outcome. Optional: save an extension conversation screenshot if allowed, ensuring no credentials are visible.

### Activity 1
- Date/time:
- Actual prompt:
- Code0 contribution:
- My independent verification:
- Final outcome:

### Activity 2
- Date/time:
- Actual prompt:
- Code0 contribution:
- My independent verification:
- Final outcome:

### Activity 3
- Date/time:
- Actual prompt:
- Code0 contribution:
- My independent verification:
- Final outcome:

### Activity 4
- Date/time:
- Actual prompt:
- Code0 contribution:
- My independent verification:
- Final outcome:

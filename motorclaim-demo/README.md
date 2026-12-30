# MotorClaim — Motor Insurance Claim Practice Application

A standalone local motor insurance demo for UI, API and end-to-end automation practice. It is a custom training application, not a replica of any insurance company website. All people, policies, vehicles, bank references and claims are synthetic. **No Playwright automation framework or test solutions are included.**

## 1. Start on Windows

Prerequisite: Node.js 20 or later (a supported LTS release is recommended).

1. Extract the ZIP, open the extracted `insurance-claim-demo` folder in VS Code.
2. Open a Command Prompt or PowerShell terminal in that folder.
3. Check Node:

   ```powershell
   node --version
   ```

4. Start the application:

   ```powershell
   node server.mjs
   ```

   Alternatively double-click `start.cmd`. No npm install, database installation, API key or internet connection is needed after Node is installed.
5. Open http://localhost:3000 in Chrome or Edge.
6. Keep the terminal open while testing. Use Ctrl+C to stop the server.

If port 3000 is occupied, use an alternative:

```powershell
$env:PORT="3001"
node server.mjs
```

Then use http://localhost:3001. In Command Prompt, use `set PORT=3001` before starting. The application binds to the local machine (127.0.0.1).

## 2. Demo login

| Field | Value |
|---|---|
| Email | demo@motorclaim.test |
| Password | Demo@123 |

Invalid credentials return an error. Use the Sign out button to end the current session.

## 3. First end-to-end flow (manual checklist)

1. Sign in. The dashboard displays three seeded claims.
2. Click New claim.
3. Choose policy POL-1001 and accident date 2025-06-15. Click Validate policy.
4. Enter a unique accident reference (for example ACC-DEMO-2001), a fictional location and a short description. Continue.
5. Fill Party 1 with Asha Demo, plate DEMO 1001, liability 30%. Add Party 2 with Ravi Demo, plate DEMO 2001, liability 70%. Continue.
6. Select Accident report and upload `sample-documents/accident-report.txt`. The filename appears in the document list. Continue.
7. Enter bank reference DEMO-BANK-2001. Review details.
8. Click Submit claim. Cancel the native confirmation once, then click again and accept. A new claim ID is generated and the status becomes Submitted.
9. Use Open report in new tab, Open report popup, and Download report. The download is a plain-text claim summary. Popup display (tab versus separate window) depends on browser settings.
10. Use the Demo assessor panel to update status to Under review, then Approved or Rejected. The timeline changes. Return to Claims and search for the new claim reference.

## 4. Policy test data

Policies are valid only when the accident date is inside the stated coverage period and not in the future. This intentionally simplified demo rule is not a production insurance eligibility determination.

| Policy | Cover | Start | End | Suggested scenario |
|---|---|---|---|---|
| POL-1001 | Comprehensive | 2025-01-01 | 2035-12-31 | Valid on 2025-06-15 |
| POL-1002 | Third Party | 2025-01-01 | 2035-12-31 | Valid on 2025-06-15 |
| POL-1003 | Comprehensive | 2020-01-01 | 2024-12-31 | Expired on 2025-06-15; valid on 2024-06-15 |
| POL-1004 | Comprehensive | 2036-01-01 | 2040-12-31 | Not yet active on 2025-06-15 |

For repeatable tests, use unique accident references. A submitted claim with the same accident reference and policy cannot be submitted a second time. Drafts can be saved and resumed, edited or deleted. Submitted claims are immutable apart from permitted status updates.

The accident report is required. Additional document types: Vehicle photo, Driving licence, Other. PDF, PNG, JPEG and TXT, maximum 5 MB each and 10 per claim. Party names and plates are required; liability must be an integer from 0 to 100 and all parties must total exactly 100%.

## 5. REST API contract

Base URL: http://localhost:3000/api

JSON requests use Content-Type: application/json. All endpoints except login and health require a valid session cookie or Authorization: Bearer <token>. Login provides the token. The browser uses an HttpOnly session cookie.

| Method | Endpoint | Success | Purpose |
|---|---|---|---|
| GET | /health | 200 | Service health |
| POST | /auth/login | 200 | Email and password; returns token and user |
| GET | /auth/me | 200 | Current demo user |
| POST | /auth/logout | 200 | Invalidate session |
| GET | /policies | 200 | List policies |
| POST | /policies/validate | 200 | Validate policy number and accident date |
| GET | /claims | 200 | List claims; supports ?status=Draft and ?q=CLM-1001 |
| POST | /claims | 201 | Create draft, return generated ID |
| GET | /claims/:id | 200 | Get claim, documents and history |
| PUT | /claims/:id | 200 | Replace editable draft fields |
| PATCH | /claims/:id | 200 | Update selected draft fields |
| DELETE | /claims/:id | 204 | Delete draft and uploaded files |
| POST | /claims/:id/documents | 201 | Multipart file upload |
| GET | /claims/:id/documents/:docId | 200 | Download stored document |
| DELETE | /claims/:id/documents/:docId | 204 | Remove draft document |
| POST | /claims/:id/submit | 200 | Validate and submit draft |
| PATCH | /claims/:id/status | 200 | Change submitted claim status |
| GET | /claims/:id/report | 200 | Download TXT report |

### Request data examples (API contract, not automation scripts)

Login JSON:

```json
{"email":"demo@motorclaim.test","password":"Demo@123"}
```

Policy validation JSON:

```json
{"policyNumber":"POL-1001","accidentDate":"2025-06-15"}
```

Claim data (POST creates a draft; PUT replaces all editable fields; PATCH updates only provided fields):

```json
{
  "policyNumber": "POL-1001",
  "accidentDate": "2025-06-15",
  "accidentNumber": "ACC-DEMO-2001",
  "location": "Demo City, East Road",
  "description": "Minor bumper damage",
  "parties": [
    {"name": "Asha Demo", "plate": "DEMO 1001", "liability": 30},
    {"name": "Ravi Demo", "plate": "DEMO 2001", "liability": 70}
  ],
  "bankReference": "DEMO-BANK-2001"
}
```

Multipart document upload uses fields `file` (binary) and `type` (for example Accident report).
Status update JSON: `{"status":"Under review"}`.
Allowed transitions: Submitted → Under review or Rejected; Under review → Approved or Rejected.
Submission requires no JSON payload.

Error cases: 400 invalid request, 401 invalid or missing authentication, 404 missing resource, 409 invalid state transition/duplicate claim, 413 oversized request, 422 validation failure.

## 6. Persistence and clean reset

The server automatically creates `data/db.json` on first launch and stores uploaded files in `data/uploads/`. Claims, status history, sessions and document metadata remain after restart. The JSON file is a lightweight local data store, not SQL Server.

To reset the demo to its original three claims and four policies:
1. Stop the server with Ctrl+C.
2. Run `node reset.mjs`.
3. Restart `node server.mjs`.

The reset deletes **all local demo claims, sessions and uploads**, so use it only when ready to start over. Do not run two server processes against the same data folder. Use separate extracted copies for independent datasets.

## 7. Suggested practice coverage

- Positive and negative login, login/session persistence.
- Policy validity (active, expired at accident date, future start, invalid date).
- Date picker, dropdown selection, form validation.
- Dynamic party addition/removal; data-driven liability rules.
- Upload valid/invalid files, remove documents, verify downloads.
- Native confirmation accept and cancel; claim remains Draft after cancel.
- Open new tab and popup; read report; download file.
- Claim search, status filter, table row validation.
- API auth, CRUD, submission, chaining, duplicate prevention, error handling.
- UI/API agreement and persistence after server restart.
- POM, custom fixtures, parallel data isolation, reports and CI/CD — build independently.

## 8. Scope and limitations

Local demo only. There is one shared synthetic user and a simplified role simulation; no production-grade authentication, authorization, database, cryptographic protection, insurance calculations or real banking integration. Do not enter actual customer information or expose the server publicly. Document MIME and size checks are training validations, not malware scanning. The report is TXT, not PDF. The supplied sample and seeded records are fictional.

Server and frontend syntax were checked. Automated HTTP checks passed for auth, policy validation, CRUD, document handling, claim submission, status transitions, report download, search and persistence on disk. A Chromium executable was unavailable in the build environment, so full interactive browser verification could not be completed there. Use the manual flow above to verify the UI on Windows.

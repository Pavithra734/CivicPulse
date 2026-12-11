# Code0 Usage in CivicPulse

This document records Code0's review and implementation work on complaint
handling, status transitions, and history access. Verification notes distinguish
automated checks, manual browser checks, and source-level security review.
Complaint-history authorization scenarios were reviewed in code only and were
not tested through HTTP requests.

## 1. Backend complaint controller review

- **Reviewed:** `backend/src/controllers/complaintController.js`, its complaint
  and status-history models, routes, and related status flows.
- **Problems identified:** Complaint status changes and history writes were
  separate operations; assignment changes could lack history; status transitions
  were not constrained; and complaint-history access did not enforce worker
  assignment ownership.
- **Changes applied:** The follow-up work documented below added transition
  validation, improved assignment history handling, and enforced role-specific
  history access.
- **Independent verification:** Findings were checked against controller,
  model, route, and frontend code. The backend controller passed `node --check`
  and `git diff --check`; the frontend production build passed with
  `npm run build`. These automated checks do not replace behavioral tests.
  Manual browser checks are listed in sections 2-4. The history authorization
  scenarios in section 5 were verified by source review only.
- **Limitations:** Cross-collection status and history writes remain non-atomic
  on the standalone MongoDB deployment. No transaction support is claimed.

## 2. `assignComplaint` review and improvement

- **Reviewed or changed:** The assignment flow in
  `backend/src/controllers/complaintController.js`.
- **Problem identified:** An assignment could be saved without its history
  entry; reassignment of an already assigned complaint did not previously
  record a history item; repeated identical assignments could create redundant
  work.
- **Change applied:** Department input is trimmed and length-checked. Generated
  history remarks are checked and the history document is validated before
  writes. The function avoids writes when an already-assigned complaint has the
  same worker and department, records initial assignments and actual
  reassignments, includes the prior worker's name when available, and uses a
  conditional update against the prior assignment. It attempts to remove the
  history record when that conditional update returns no match. If the update
  throws and its outcome may be uncertain, it retains the history record and
  logs the issue for reconciliation.
- **Independent verification:** The function and its related model constraints
  were reviewed directly.
  `node --check backend/src/controllers/complaintController.js` and
  `git diff --check` passed.
  No assignment integration test was run. The manual browser assignment check
  is listed in section 4.
- **Limitations:** The complaint and history are separate documents. Without a
  transaction, a process failure or uncertain database acknowledgement can
  leave an orphan history entry or require reconciliation. A failed cleanup
  after a definite conditional-update conflict can also leave history behind.

## 3. Backend complaint status transition validation

- **Reviewed or changed:** `updateComplaintStatus` in
  `backend/src/controllers/complaintController.js`.
- **Problem identified:** The endpoint accepted any enumerated status from any
  current status, including statuses intended to be controlled by assignment,
  worker, or citizen workflow endpoints.
- **Change applied:** The endpoint now allows only:
  - `SUBMITTED` -> `UNDER_REVIEW`
  - `UNDER_REVIEW` -> `APPROVED`, `REJECTED`, or `NEEDS_INFO`
  - `NEEDS_INFO` -> `UNDER_REVIEW`
  - `REOPENED` -> `UNDER_REVIEW`

  Other transitions return HTTP 400 before a history entry is created. Existing
  remarks validation and response format were preserved.
- **Independent verification:**
  `node --check backend/src/controllers/complaintController.js` and
  `git diff --check` passed. The backend has no configured controller test
  suite; no automated behavioral tests were run. The manual status workflow
  check is listed in section 4.
- **Limitations:** History is still written before saving the complaint. If the
  complaint save fails, history may describe a change that did not persist.
  Concurrent updates are not guarded by a conditional status update.

## 4. Admin frontend status dropdown

- **Reviewed or changed:** `frontend/src/pages/AdminComplaintDetails.jsx`.
- **Problem identified:** The dropdown offered statuses the backend status
  endpoint now rejects and allowed the admin UI to suggest invalid transitions.
- **Change applied:** Dropdown options are derived from the complaint's current
  status using the same allowed transition map. The dropdown starts with a
  placeholder, and the submit button is disabled until a transition is selected.
  Remarks handling, API calls, and surrounding UI behavior were preserved.
- **Independent verification:** The frontend production build passed with
  `npm run build`.
- **Manual browser verification:**
  1. In the admin dashboard, changed a complaint from `SUBMITTED` to
     `UNDER_REVIEW`, then to `APPROVED`, and assigned it to a worker.
  2. In the worker dashboard, verified the assigned complaint appeared and
     displayed the worker's name and email.
  3. In the worker workflow, submitted a complaint resolution; after refresh,
     its status displayed `RESOLUTION_SUBMITTED`.
  4. On a separate test complaint, confirmed the resolution as a citizen. The
     complaint displayed `RESOLVED`, and its status history included the
     citizen confirmation remark.
- **Limitations:** The build verifies compilation and bundling, not browser
  behavior. The manual workflow checks above do not test complaint-history
  authorization permissions.

## 5. Complaint history access security review

- **Reviewed or changed:** `getComplaintHistory` in
  `backend/src/controllers/complaintController.js`, along with its route and
  authentication middleware.
- **Problem identified:** Before the fix, workers could read history for
  complaints that were not assigned to them.
- **Change applied:** Access is allowed for admins, the citizen who reported
  the complaint, or the worker assigned to it. IDs are compared using
  `String()` conversion. All other roles and ownership/assignment mismatches
  receive HTTP 403. The route and response format were unchanged.
- **Independent verification:** The updated function was re-reviewed against
  all six scenarios:
  1. Admin accessing any complaint: allowed.
  2. Citizen accessing their own complaint: allowed.
  3. Citizen accessing another citizen's complaint: denied.
  4. Assigned worker accessing the complaint: allowed.
  5. Unassigned worker accessing the complaint: denied.
  6. Unknown or unsupported role: denied.

  Missing or malformed complaint IDs are rejected before the history query;
  missing reporter or worker references do not grant access. The controller
  passed `node --check` and `git diff --check`. All six authorization scenarios
  were verified by Code0 source review only; they were not tested through HTTP
  requests. The citizen history display check in section 4 was a separate UI
  workflow check, not an authorization test.
- **Limitations:** The authorization check trusts the role in the signed JWT.
  The authentication middleware does not re-check current account status or
  role on each request, so deactivation or role changes may not take effect
  until the token expires. No authentication middleware change was made here.

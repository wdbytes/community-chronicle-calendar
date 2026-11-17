# Phase A completion

## Delivered
- Public `/submit` page with required event details, category, community-zone dates, optional end date and URLs, all-day option, and submitter contact fields.
- Submission confirmation and links back to the calendar; a visible Submit an Event link in the public header.
- Administrator pending-review count, quick Approve/Reject controls with labeled icons, and private submitter details. Existing editing and deletion remain available.
- No email notifications, external services, authentication changes, sample-event deletions, or calendar redesign.

## Changed files
- `src/routes/submit.tsx` and `src/components/calendar/EventSubmissionForm.tsx`: public submission page and form.
- `src/lib/event-submission.ts`, `event-submission.functions.ts`, and `event-submission.test.ts`: shared validation, pending-only intake, and safeguards tests.
- `src/routes/index.tsx`: submission navigation.
- `src/lib/admin-events.functions.ts`, `calendar-types.ts`, `src/components/admin/AdminEventsTable.tsx`, and `src/routes/_authenticated/admin.tsx`: private contact retrieval, moderation, and counter.
- `drizzle/migrations/0004_public_event_submission.sql`: additive submitter columns and private contact access.
- Generated database types and route tree, `AGENTS.md`, and `roadmap.md` updated.

## Storage and security
- Existing events table gains two nullable columns: `submitted_by_name` and `submitted_by_organization`. Existing `submitted_by_email` is reused.
- Client and server share a strict Zod schema: required fields, lengths, date ordering, valid email, UUID category, and HTTP/HTTPS URLs. Server verifies the category exists.
- A hidden honeypot rejects populated submissions. This is basic spam protection, not comprehensive bot prevention or rate limiting.
- The public intake accepts only submission fields, forces pending status, and returns only confirmation, never the event or contact information.
- Direct public writes remain blocked by existing RLS. Published-only public reads and all administrator policies remain in place.
- Contact columns cannot be read directly by anonymous or ordinary authenticated clients, even for published events. Only the administrator list, after the existing server-side role check, retrieves contacts through a privileged server client.
- Approve/Reject requires verified administrator access, updates the original pending record, and never duplicates it. Rejected events remain private.
- No additional secrets or services are needed for Phase A. Existing site-wide CSRF protection is retained.

## Verification performed
- 23 automated tests pass; preview reports successful compilation.
- Anonymous visitor submitted a real temporary event and saw confirmation.
- Pending event did not appear publicly; signed-in administrator saw its contacts and approved it.
- Approved event appeared in the public agenda without submitter contacts.
- A second submission was rejected and stayed private.
- Both temporary test entries were removed through the administrator delete confirmation; existing entries were untouched.
- Direct anonymous contact queries and direct publication attempts failed; pending queries returned no rows.
- Mobile submission form at 390px fits without horizontal overflow. Administrator logout returned to the login page. No page errors in the workflow check.
- Administrator checks used a managed signed-in session, not a password. Separate ordinary-account denial and password-based login were not retested.

## Your manual checks and remaining setup
1. Publish the updated app so these changes appear on the live website, not only the preview.
2. Open the public calendar, select Submit an Event, and submit your own test event. Try an empty required field, invalid email, and end date before start.
3. Sign in at `/admin/login`; confirm the pending count, private submitter fields, and Approve/Reject icon tooltips.
4. Approve the event and confirm it appears in the calendar; reject a second event and confirm it does not appear.
5. Test existing editing and deletion, plus an all-day submission and the form on your phone.
6. The earlier recommendation to disable general public account signup in Cloud Auth settings remains outstanding; no public administrator-registration interface or role-assignment endpoint exists. Email notifications remain intentionally deferred.
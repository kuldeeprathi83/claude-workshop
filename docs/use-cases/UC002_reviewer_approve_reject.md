# UC-002: Reviewer Approves or Rejects a Permit

**Actor:** Reviewer / Supervisor  
**Precondition:** Permit is in SUBMITTED or UNDER_REVIEW status. Reviewer is assigned to permit's tenant.

## Main Flow
1. Reviewer opens Review Queue
2. Selects permit to review
3. Views permit details, documents, and applicant info
4. Downloads and verifies documents
5. Enters remarks
6. Clicks "Approve" or "Reject"
7. System transitions status: `UNDER_REVIEW → APPROVED | REJECTED`
8. System records audit log entry (immutable)
9. System notifies applicant via email/SMS

## Alternate Flow — Escalation
6a. Reviewer clicks "Escalate to Supervisor"  
6b. Status changes to `ESCALATED`  
6c. Supervisor receives notification  
6d. Supervisor reviews and takes final decision

## Alternate Flow — Concurrent Review Conflict
6a. Two reviewers attempt to update simultaneously  
6b. System uses optimistic locking (updated_at check)  
6c. Second reviewer sees conflict error and must refresh

## Test Cases
- [ ] Approve a SUBMITTED permit — expect APPROVED + audit log entry + notification sent
- [ ] Reject with remarks — expect REJECTED + remarks persisted
- [ ] Escalate — expect ESCALATED + supervisor notification
- [ ] Approve as APPLICANT role — expect 403 Forbidden
- [ ] Approve permit from different tenant — expect 404 (RLS blocks)

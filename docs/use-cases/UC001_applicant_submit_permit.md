# UC-001: Applicant Submits a Building Permit Application

**Actor:** Applicant  
**Precondition:** Applicant is registered and logged in.

## Main Flow
1. Applicant navigates to "Apply for Building Permit"
2. Fills in property address, plot area, construction type
3. Uploads required documents (site plan, ownership proof, NOC)
4. Clicks "Submit Application"
5. System transitions permit status: `DRAFT → SUBMITTED`
6. System assigns a unique permit number (e.g. `MH-BP-20240601-00042`)
7. System sends confirmation notification (email/SMS)
8. Applicant sees success message with permit number

## Alternate Flow — Missing Documents
3a. Applicant skips mandatory document  
3b. System shows inline validation error  
3c. Flow returns to step 3

## Alternate Flow — Network Error
4a. Submission fails  
4b. System shows error with helpdesk contact  
4c. Draft is preserved; applicant can retry

## Test Cases
- [ ] Submit with all required fields — expect SUBMITTED status + permit number
- [ ] Submit with missing address — expect 400 validation error
- [ ] Submit without mandatory document — expect blocked at UI level
- [ ] Submit as REVIEWER role — expect 403 Forbidden

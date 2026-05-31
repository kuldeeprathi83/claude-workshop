# UC-003: Onboard a New State Government (Tenant)

**Actor:** Platform Admin  
**Precondition:** Admin has access to Supabase Studio or admin API.

## Main Flow
1. Admin inserts a new row in `tenants` with `state_code`, `state_name`, and `config` (theme, logo)
2. RLS policies automatically scope data isolation — no code deployment required
3. Admin creates first ADMIN user for the new state via Supabase Auth
4. Admin configures email/SMS templates in notification-service for the new state
5. State goes live at the same portal URL; tenant resolved from JWT claim

## Test Cases
- [ ] Create tenant MH — verify applicants from MH cannot see KA permits
- [ ] Create tenant KA — verify RLS isolation is enforced at DB level
- [ ] Login as MH admin — expect only MH users in user list

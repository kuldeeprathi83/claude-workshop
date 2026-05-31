-- ============================================================
-- Row Level Security Policies — tenant isolation
-- ============================================================

ALTER TABLE tenants     ENABLE ROW LEVEL SECURITY;
ALTER TABLE users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE permits     ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents   ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Helper: get current user's tenant_id from JWT claims
CREATE OR REPLACE FUNCTION current_tenant_id() RETURNS UUID AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::UUID;
$$ LANGUAGE SQL STABLE;

-- Helper: get current user's role
CREATE OR REPLACE FUNCTION current_user_role() RETURNS user_role AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'role')::user_role;
$$ LANGUAGE SQL STABLE;

-- USERS: see only own tenant
CREATE POLICY users_tenant_isolation ON users
  USING (tenant_id = current_tenant_id());

-- PERMITS: applicants see own permits; reviewers/supervisors see all in tenant
CREATE POLICY permits_applicant ON permits
  FOR SELECT USING (
    tenant_id = current_tenant_id() AND (
      applicant_id = auth.uid() OR
      current_user_role() IN ('REVIEWER', 'SUPERVISOR', 'ADMIN')
    )
  );

CREATE POLICY permits_insert ON permits
  FOR INSERT WITH CHECK (
    tenant_id = current_tenant_id() AND
    applicant_id = auth.uid() AND
    current_user_role() = 'APPLICANT'
  );

CREATE POLICY permits_update ON permits
  FOR UPDATE USING (
    tenant_id = current_tenant_id() AND (
      (applicant_id = auth.uid() AND status = 'DRAFT') OR
      current_user_role() IN ('REVIEWER', 'SUPERVISOR', 'ADMIN')
    )
  );

-- DOCUMENTS: same tenant
CREATE POLICY docs_tenant_isolation ON documents
  USING (tenant_id = current_tenant_id());

-- AUDIT LOGS: read-only, same tenant
CREATE POLICY audit_read ON audit_logs
  FOR SELECT USING (tenant_id = current_tenant_id());

-- NOTIFICATIONS: recipient only
CREATE POLICY notif_recipient ON notifications
  FOR SELECT USING (
    tenant_id = current_tenant_id() AND recipient_id = auth.uid()
  );

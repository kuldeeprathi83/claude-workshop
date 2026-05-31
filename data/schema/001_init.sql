-- ============================================================
-- Claude-Workshop: Building Permit Portal — Initial Schema
-- Multi-tenant: every table is scoped by tenant_id
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------
-- TENANTS (one row per state deployment)
-- ------------------------------------------------------------
CREATE TABLE tenants (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_code    VARCHAR(10)  NOT NULL UNIQUE,   -- e.g. 'MH', 'KA', 'DL'
  state_name    TEXT         NOT NULL,
  config        JSONB        NOT NULL DEFAULT '{}', -- theme, logo_url, contact
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- USERS (linked to Supabase Auth)
-- ------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('APPLICANT', 'REVIEWER', 'SUPERVISOR', 'ADMIN');

CREATE TABLE users (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id     UUID         NOT NULL REFERENCES tenants(id),
  full_name     TEXT         NOT NULL,
  phone         VARCHAR(20),
  role          user_role    NOT NULL DEFAULT 'APPLICANT',
  department    TEXT,                              -- for REVIEWER / SUPERVISOR
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- PERMITS
-- ------------------------------------------------------------
CREATE TYPE permit_status AS ENUM (
  'DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'ESCALATED'
);

CREATE TABLE permits (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID          NOT NULL REFERENCES tenants(id),
  applicant_id    UUID          NOT NULL REFERENCES users(id),
  reviewer_id     UUID          REFERENCES users(id),
  permit_number   TEXT          UNIQUE,           -- auto-assigned on SUBMIT
  status          permit_status NOT NULL DEFAULT 'DRAFT',
  property_address TEXT         NOT NULL,
  plot_area_sqm   NUMERIC(10,2),
  construction_type TEXT,                         -- residential/commercial/industrial
  remarks         TEXT,
  submitted_at    TIMESTAMPTZ,
  reviewed_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Auto-generate permit number on SUBMIT
CREATE OR REPLACE FUNCTION assign_permit_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'SUBMITTED' AND OLD.status = 'DRAFT' THEN
    NEW.permit_number := NEW.tenant_id::TEXT || '-BP-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEXTVAL('permit_seq')::TEXT, 5, '0');
    NEW.submitted_at := NOW();
  END IF;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE permit_seq START 1;

CREATE TRIGGER trg_permit_number
  BEFORE UPDATE ON permits
  FOR EACH ROW EXECUTE FUNCTION assign_permit_number();

-- ------------------------------------------------------------
-- DOCUMENTS
-- ------------------------------------------------------------
CREATE TYPE doc_type AS ENUM (
  'SITE_PLAN', 'OWNERSHIP_PROOF', 'NOC', 'STRUCTURAL_DRAWING', 'OTHER'
);

CREATE TABLE documents (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID      NOT NULL REFERENCES tenants(id),
  permit_id     UUID      NOT NULL REFERENCES permits(id) ON DELETE CASCADE,
  uploaded_by   UUID      NOT NULL REFERENCES users(id),
  doc_type      doc_type  NOT NULL,
  file_name     TEXT      NOT NULL,
  storage_path  TEXT      NOT NULL,              -- Supabase Storage path
  is_verified   BOOLEAN   NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- AUDIT LOGS (immutable — no UPDATE/DELETE allowed)
-- ------------------------------------------------------------
CREATE TABLE audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID      NOT NULL REFERENCES tenants(id),
  permit_id     UUID      REFERENCES permits(id),
  actor_id      UUID      REFERENCES users(id),
  action        TEXT      NOT NULL,              -- e.g. 'STATUS_CHANGED', 'DOC_UPLOADED'
  old_value     JSONB,
  new_value     JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent mutation of audit logs
CREATE RULE no_update_audit AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE RULE no_delete_audit AS ON DELETE TO audit_logs DO INSTEAD NOTHING;

-- ------------------------------------------------------------
-- NOTIFICATIONS
-- ------------------------------------------------------------
CREATE TYPE notif_status AS ENUM ('PENDING', 'SENT', 'FAILED');
CREATE TYPE notif_channel AS ENUM ('EMAIL', 'SMS', 'IN_APP');

CREATE TABLE notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     UUID          NOT NULL REFERENCES tenants(id),
  permit_id     UUID          REFERENCES permits(id),
  recipient_id  UUID          NOT NULL REFERENCES users(id),
  channel       notif_channel NOT NULL,
  subject       TEXT,
  body          TEXT          NOT NULL,
  status        notif_status  NOT NULL DEFAULT 'PENDING',
  sent_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

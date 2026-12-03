-- DAKIRA migration 0001
-- Identity, businesses, memberships and permissions.

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name VARCHAR(150) NOT NULL,
  password_hash TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('active', 'pending', 'suspended', 'closed')),
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'ar',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE user_identifiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  identifier_type VARCHAR(10) NOT NULL
    CHECK (identifier_type IN ('phone', 'email')),
  identifier_value VARCHAR(255) NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_user_identifier
    UNIQUE (identifier_type, identifier_value),

  CONSTRAINT ck_identifier_verification
    CHECK (
      (verified = FALSE AND verified_at IS NULL)
      OR
      (verified = TRUE AND verified_at IS NOT NULL)
    )
);

CREATE UNIQUE INDEX uq_user_primary_identifier
  ON user_identifiers (user_id, identifier_type)
  WHERE is_primary = TRUE;

CREATE INDEX idx_user_identifiers_user
  ON user_identifiers (user_id);

CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name VARCHAR(200),
  display_name VARCHAR(200) NOT NULL,
  registration_number VARCHAR(100),
  country_code CHAR(2),
  default_currency CHAR(3) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'suspended', 'closed')),
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_businesses_status
  ON businesses (status);

CREATE INDEX idx_businesses_created_by
  ON businesses (created_by);

CREATE TABLE business_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  name_ar VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO business_types (code, name_ar, name_en)
VALUES
  ('shop', 'محل', 'Shop'),
  ('distributor', 'موزع', 'Distributor'),
  ('warehouse', 'مستودع', 'Warehouse'),
  ('wholesaler', 'تاجر جملة', 'Wholesaler'),
  ('retailer', 'تاجر مفرق', 'Retailer'),
  ('service_provider', 'مقدم خدمات', 'Service Provider');

CREATE TABLE business_type_assignments (
  business_id UUID NOT NULL
    REFERENCES businesses(id) ON DELETE RESTRICT,
  business_type_id UUID NOT NULL
    REFERENCES business_types(id) ON DELETE RESTRICT,

  PRIMARY KEY (business_id, business_type_id)
);

CREATE TABLE business_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL
    REFERENCES businesses(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  status VARCHAR(20) NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited', 'active', 'suspended', 'revoked')),
  joined_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_business_membership
    UNIQUE (business_id, user_id),

  CONSTRAINT uq_membership_business_pair
    UNIQUE (id, business_id)
);

CREATE INDEX idx_memberships_user_status
  ON business_memberships (user_id, status);

CREATE INDEX idx_memberships_business_status
  ON business_memberships (business_id, status);

CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID
    REFERENCES businesses(id) ON DELETE RESTRICT,
  code VARCHAR(80) NOT NULL,
  name_ar VARCHAR(120) NOT NULL,
  description TEXT,
  is_system_role BOOLEAN NOT NULL DEFAULT FALSE,

  CONSTRAINT ck_role_scope
    CHECK (
      (is_system_role = TRUE AND business_id IS NULL)
      OR
      (is_system_role = FALSE AND business_id IS NOT NULL)
    )
);

CREATE UNIQUE INDEX uq_business_role_code
  ON roles (business_id, code)
  WHERE business_id IS NOT NULL;

CREATE UNIQUE INDEX uq_system_role_code
  ON roles (code)
  WHERE business_id IS NULL;

CREATE TABLE permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  module VARCHAR(80) NOT NULL
);

CREATE TABLE role_permissions (
  role_id UUID NOT NULL
    REFERENCES roles(id) ON DELETE RESTRICT,
  permission_id UUID NOT NULL
    REFERENCES permissions(id) ON DELETE RESTRICT,

  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE membership_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL,
  membership_id UUID NOT NULL,
  role_id UUID NOT NULL
    REFERENCES roles(id) ON DELETE RESTRICT,
  assigned_by UUID NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_membership_role_membership
    FOREIGN KEY (membership_id, business_id)
    REFERENCES business_memberships(id, business_id)
    ON DELETE RESTRICT,

  CONSTRAINT uq_membership_role
    UNIQUE (membership_id, role_id)
);

CREATE INDEX idx_membership_roles_business
  ON membership_roles (business_id, membership_id);

-- Prevent assigning a role from another business.
-- System roles (business_id IS NULL) are allowed.

CREATE OR REPLACE FUNCTION enforce_membership_role_scope()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  assigned_business_id UUID;
BEGIN
  SELECT business_id
    INTO assigned_business_id
    FROM roles
    WHERE id = NEW.role_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ROLE_NOT_FOUND';
  END IF;

  IF assigned_business_id IS NOT NULL
     AND assigned_business_id <> NEW.business_id THEN
    RAISE EXCEPTION 'ROLE_BUSINESS_SCOPE_MISMATCH';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_membership_role_scope
BEFORE INSERT OR UPDATE OF business_id, role_id
ON membership_roles
FOR EACH ROW
EXECUTE FUNCTION enforce_membership_role_scope();


-- A role cannot move between system and business scopes.
CREATE OR REPLACE FUNCTION prevent_role_scope_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.business_id IS DISTINCT FROM NEW.business_id THEN
    RAISE EXCEPTION 'ROLE_SCOPE_IS_IMMUTABLE';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_role_scope_change
BEFORE UPDATE OF business_id ON roles
FOR EACH ROW
EXECUTE FUNCTION prevent_role_scope_change();

CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL
    REFERENCES businesses(id) ON DELETE RESTRICT,
  invited_by UUID NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  invited_identifier VARCHAR(255) NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_by UUID
    REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ
);

CREATE INDEX idx_invitations_business_status
  ON invitations (business_id, status);

CREATE INDEX idx_invitations_expiry
  ON invitations (expires_at)
  WHERE status = 'pending';

CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,
  refresh_token_hash TEXT NOT NULL UNIQUE,
  device_id VARCHAR(150),
  device_name VARCHAR(150),
  ip_address INET,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);

CREATE INDEX idx_user_sessions_user
  ON user_sessions (user_id, expires_at);

CREATE INDEX idx_user_sessions_active
  ON user_sessions (user_id)
  WHERE revoked_at IS NULL;

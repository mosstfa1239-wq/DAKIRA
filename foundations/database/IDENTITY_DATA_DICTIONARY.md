# DAKIRA - Identity and Business Data Dictionary

## 1. General conventions

- Database: PostgreSQL.
- Primary identifiers: UUID.
- Time fields: TIMESTAMPTZ.
- Database names: snake_case.
- Passwords: securely hashed, never stored in plain text.
- Phone numbers: normalized international format.
- Emails: normalized before uniqueness checks.
- All business-owned records must be tenant-scoped.
- Financial and security actions must be auditable.

## 2. users

Purpose: Represents a human account, independent of business ownership.

Fields:
- id: UUID, primary key.
- display_name: VARCHAR(150), required.
- password_hash: TEXT, nullable when external authentication is used.
- status: ENUM(active, pending, suspended, closed).
- preferred_language: VARCHAR(10), default ar.
- created_at: TIMESTAMPTZ, required.
- updated_at: TIMESTAMPTZ, required.
- last_login_at: TIMESTAMPTZ, nullable.

Rules:
- One person should have one account.
- A user may own or join multiple businesses.
- Never store a plaintext password.
- Account suspension must not delete business records.

## 3. user_identifiers

Purpose: Stores login and contact identifiers.

Fields:
- id: UUID, primary key.
- user_id: UUID, foreign key to users.
- identifier_type: ENUM(phone, email).
- identifier_value: VARCHAR(255), normalized.
- is_verified: BOOLEAN, default false.
- verified_at: TIMESTAMPTZ, nullable.
- is_primary: BOOLEAN, default false.
- created_at: TIMESTAMPTZ.

Rules:
- A normalized identifier must not belong to multiple users.
- Verification is required before using an identifier as a verified contact.
- A user may have multiple identifiers.
- Enforce uniqueness with database constraints.

## 4. businesses

Purpose: Represents an independent commercial entity.

Fields:
- id: UUID, primary key.
- legal_name: VARCHAR(200), nullable.
- display_name: VARCHAR(200), required.
- registration_number: VARCHAR(100), nullable.
- country_code: VARCHAR(2), nullable.
- default_currency: VARCHAR(3), required.
- status: ENUM(pending, active, suspended, closed).
- created_by: UUID, foreign key to users.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- A business is independent from its owner's user account.
- Business records remain even if an owner account is suspended.
- Every business has its own data boundary.
- Registration numbers are not assumed globally unique without jurisdiction rules.

## 5. business_types

Purpose: Defines commercial activity categories.

Fields:
- id: UUID, primary key.
- code: VARCHAR(50), unique.
- name_ar: VARCHAR(150), required.
- name_en: VARCHAR(150), nullable.
- is_active: BOOLEAN, default true.

Initial categories:
- shop
- distributor
- warehouse
- wholesaler
- retailer
- service_provider

## 6. business_type_assignments

Purpose: Allows one business to operate in multiple categories.

Fields:
- business_id: UUID, foreign key to businesses.
- business_type_id: UUID, foreign key to business_types.
- created_at: TIMESTAMPTZ.

Constraints:
- Composite primary key (business_id, business_type_id).
- No duplicate category assignment.

## 7. business_memberships

Purpose: Connects users to businesses.

Fields:
- id: UUID, primary key.
- business_id: UUID, foreign key to businesses.
- user_id: UUID, foreign key to users.
- status: ENUM(invited, active, suspended, revoked).
- joined_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Constraints:
- Unique (business_id, user_id).
- A user can join multiple businesses.
- A business can have multiple members.
- Membership status controls access.

## 8. roles

Purpose: Defines reusable permission groups.

Fields:
- id: UUID, primary key.
- business_id: UUID, nullable for system-defined roles.
- code: VARCHAR(80), required.
- name_ar: VARCHAR(150), required.
- description: TEXT, nullable.
- is_system_role: BOOLEAN, default false.
- created_at: TIMESTAMPTZ.

Rules:
- System roles cannot be edited by ordinary business users.
- Custom roles belong to one business.
- Role names and codes must be scoped appropriately.

Initial roles:
- owner
- business_manager
- accountant
- cashier
- warehouse_manager
- sales_employee
- purchasing_employee
- viewer

## 9. permissions

Purpose: Defines precise system capabilities.

Fields:
- id: UUID, primary key.
- code: VARCHAR(120), unique.
- description: TEXT, nullable.
- module: VARCHAR(80), required.

Examples:
- products.view
- products.create
- products.update
- inventory.view
- inventory.adjust
- invoices.view
- invoices.create
- invoices.post
- payments.view
- payments.create
- payments.confirm
- reports.view
- members.manage
- settings.manage

## 10. role_permissions

Purpose: Assigns capabilities to roles.

Fields:
- role_id: UUID, foreign key to roles.
- permission_id: UUID, foreign key to permissions.
- created_at: TIMESTAMPTZ.

Constraints:
- Composite primary key (role_id, permission_id).

## 11. membership_roles

Purpose: Assigns roles to a specific business membership.

Fields:
- membership_id: UUID, foreign key to business_memberships.
- role_id: UUID, foreign key to roles.
- assigned_by: UUID, foreign key to users.
- assigned_at: TIMESTAMPTZ.

Constraints:
- Composite primary key (membership_id, role_id).
- A role must belong to the same business as the membership, unless it is a system role.
- Validate this rule in database-safe application logic or database constraints.

## 12. invitations

Purpose: Controls invitations to join a business.

Fields:
- id: UUID, primary key.
- business_id: UUID, foreign key to businesses.
- invited_by: UUID, foreign key to users.
- target_identifier: VARCHAR(255), required.
- token_hash: TEXT, required.
- status: ENUM(pending, accepted, expired, revoked).
- expires_at: TIMESTAMPTZ, required.
- accepted_by: UUID, nullable, foreign key to users.
- created_at: TIMESTAMPTZ.

Rules:
- Never store invitation tokens in plaintext.
- Invitation acceptance requires valid token and identity verification.
- Expired or revoked invitations cannot be reused.

## 13. user_sessions

Purpose: Tracks authenticated devices and sessions.

Fields:
- id: UUID, primary key.
- user_id: UUID, foreign key to users.
- refresh_token_hash: TEXT, required.
- device_id: UUID, nullable.
- device_name: VARCHAR(150), nullable.
- ip_address: INET, nullable.
- expires_at: TIMESTAMPTZ, required.
- revoked_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.
- last_used_at: TIMESTAMPTZ, nullable.

Rules:
- Store token hashes, not raw refresh tokens.
- Support session revocation.
- Users can review and revoke their active devices.
- Expired sessions cannot authenticate.

## 14. Required indexes and constraints

- Primary key on every table.
- Foreign keys on every relationship.
- Unique normalized user identifiers.
- Unique business membership per user and business.
- Index membership lookups by user_id and business_id.
- Index session lookups by user_id and expires_at.
- Index invitations by business_id and status.
- Index role and permission mappings.
- Enforce tenant boundaries in authorization and database access policies.
- Never trust a client-supplied business_id without membership verification.

## 15. Security decisions

- Authentication and authorization are separate.
- Being a business owner does not grant access to unrelated businesses.
- A system administrator is not automatically entitled to inspect private financial records.
- Sensitive access requires explicit permission and audit logging.
- Revoking membership must immediately block future access.
- Data export and sharing require authorization.

## Status

Identity and business data dictionary documented.
Physical database schema is not yet implemented.
Automated constraints and security tests are pending.

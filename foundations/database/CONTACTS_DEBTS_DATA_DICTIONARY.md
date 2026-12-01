# DAKIRA - Customers, Suppliers and Debts Data Dictionary

## 1. Business Contacts

Table: business_contacts

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- contact_type: ENUM(customer, supplier, both).
- display_name: VARCHAR(200), required.
- phone: VARCHAR(40), nullable.
- email: VARCHAR(255), nullable.
- address: TEXT, nullable.
- notes: TEXT, nullable.
- linked_business_id: UUID, nullable.
- status: ENUM(active, inactive, blocked).
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Each contact belongs to one business.
- The same person may be a customer in one business and supplier in another.
- A contact can exist without a DAKIRA account.
- Linked businesses require verified consent.
- Never merge contact ledgers automatically based only on matching names or phone numbers.

## 2. Contact Relationship Verification

Table: contact_relationships

Fields:
- id: UUID, primary key.
- requesting_business_id: UUID, required.
- responding_business_id: UUID, required.
- relationship_type: ENUM(customer_supplier, distributor_shop, warehouse_customer, other).
- status: ENUM(pending, accepted, rejected, revoked).
- requested_by: UUID, required.
- responded_by: UUID, nullable.
- accepted_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.

Rules:
- Both businesses must authorize the relationship.
- Each business keeps its own accounting records.
- Revoking a relationship does not erase historical documents.
- Sharing permissions are separate from relationship verification.

## 3. Contact Addresses and Identifiers

Tables:
- contact_identifiers
- contact_addresses

Purpose:
- Store multiple phone numbers, emails and addresses.
- Mark primary contact information.
- Preserve changes where required for historical documents.
- Verify ownership before using identifiers for sensitive actions.

## 4. Receivable and Payable Accounts

Table: contact_account_links

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- contact_id: UUID, required.
- receivable_account_id: UUID, nullable.
- payable_account_id: UUID, nullable.
- currency_code: VARCHAR(3), required.
- created_at: TIMESTAMPTZ.

Rules:
- Each business owns its own ledger accounts.
- A customer balance represents an amount owed to the business.
- A supplier balance represents an amount owed by the business.
- Different currencies require separate account balances.
- Ledger balances are derived from posted accounting entries.

## 5. Payments

Table: payments

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- contact_id: UUID, nullable.
- payment_number: VARCHAR(100), required.
- direction: ENUM(incoming, outgoing).
- amount: NUMERIC(20,6), required.
- currency_code: VARCHAR(3), required.
- payment_method_id: UUID, nullable.
- payment_date: TIMESTAMPTZ, required.
- status: ENUM(draft, pending_verification, confirmed, rejected, reversed).
- external_reference: VARCHAR(150), nullable.
- notes: TEXT, nullable.
- created_by: UUID, required.
- verified_by: UUID, nullable.
- verified_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.

Rules:
- Amount must be greater than zero.
- Pending payments do not reduce confirmed debt.
- Only authorized users can confirm payments.
- Confirmation creates accounting entries.
- Reversal requires a separate traceable transaction.
- Duplicate external references are checked according to payment provider rules.

## 6. Payment Allocations

Table: payment_allocations

Fields:
- id: UUID, primary key.
- payment_id: UUID, required.
- document_type: VARCHAR(50), required.
- document_id: UUID, required.
- allocated_amount: NUMERIC(20,6), required.
- created_at: TIMESTAMPTZ.

Rules:
- Partial allocations are supported.
- Unallocated balances remain available as customer or supplier credit.
- Allocations cannot exceed confirmed unallocated payment amounts.
- Allocations cannot exceed the applicable document balance.
- Reallocations must be audited.

## 7. Debt Installments

Table: debt_installments

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- contact_id: UUID, required.
- source_document_type: VARCHAR(50), required.
- source_document_id: UUID, required.
- installment_number: INTEGER, required.
- amount: NUMERIC(20,6), required.
- currency_code: VARCHAR(3), required.
- due_date: DATE, required.
- status: ENUM(pending, partially_paid, paid, overdue, cancelled).
- created_at: TIMESTAMPTZ.

Rules:
- Support installment plans.
- Installment paid amounts are calculated only from explicit, confirmed applications of payments to those installments. Such applications are optional and must be audited. General running-account payments do not automatically allocate to installments or follow FIFO. The confirmed business running-account ledger remains the financial source of truth, and an installment application must not create a second payment or accounting effect.
- Overdue status is derived from due date and outstanding balance.
- Installments must reference valid business documents.

## 8. Opening Balances

Table: opening_balances

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- contact_id: UUID, required.
- balance_direction: ENUM(receivable, payable).
- amount: NUMERIC(20,6), required.
- currency_code: VARCHAR(3), required.
- effective_date: DATE, required.
- notes: TEXT, nullable.
- created_by: UUID, required.
- approved_by: UUID, nullable.
- created_at: TIMESTAMPTZ.

Rules:
- Opening balances require authorization.
- Each opening balance creates accounting entries.
- Historical balances must not be fabricated as new invoices.
- Preserve the source and explanation of imported balances.

## 9. Account Statements

Statements are generated from posted accounting entries.

Each statement includes:
- Transaction date.
- Document reference.
- Description.
- Debit.
- Credit.
- Running balance.
- Currency.
- Payment or adjustment status.

Rules:
- Statements must be reproducible from ledger entries.
- Filters include date range, currency and document type.
- Never calculate balances from unverified draft documents.
- Exported statements must identify their generation time.

## 10. Disputes and Reconciliation

Tables:
- account_reconciliation_sessions
- account_reconciliation_items
- contact_disputes

Purpose:
- Compare the two parties' shared document references.
- Identify missing or mismatched invoices and payments.
- Record disagreements and explanations.
- Preserve each party's independent ledger.
- Allow authorized users to confirm reconciliation results.

Rules:
- Matching documents does not automatically modify balances.
- Both parties must confirm shared reconciliation results.
- Disputes remain auditable.
- Resolution creates documented adjustments when necessary.

## 11. Reminders and Collections

Table: debt_reminders

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- contact_id: UUID, required.
- installment_id: UUID, nullable.
- reminder_type: ENUM(upcoming_due, overdue, manual_followup).
- scheduled_at: TIMESTAMPTZ, required.
- status: ENUM(pending, sent, failed, cancelled).
- sent_at: TIMESTAMPTZ, nullable.
- created_by: UUID, nullable.
- created_at: TIMESTAMPTZ.

Rules:
- Reminder sending requires authorized configuration.
- Users can disable automated reminders.
- Do not disclose financial information to an unverified recipient.

## 12. Required Indexes and Constraints

- Index contacts by business_id and display_name.
- Index contacts by business_id and contact_type.
- Index payments by business_id, contact_id and payment_date.
- Index payments by status and payment_date.
- Index installments by business_id and due_date.
- Index account links by business_id and currency_code.
- Index reconciliation sessions by status.
- Enforce tenant ownership for all linked records.

## 13. Financial Integrity

- All money uses exact decimal types.
- Each currency has a separate balance.
- Confirmed payments create balanced accounting entries.
- Pending payments never settle confirmed debt.
- Account statements derive from ledger records.
- No silent debt deletion or balance rewriting.
- Every adjustment includes actor, timestamp and reason.

## Status

Customers, suppliers, contacts and debt data dictionary documented.
Physical schema and accounting integration are pending.
Automated reconciliation and debt tests are pending.


## 14. Running Account and Optional Payment Allocation

Authoritative design clarification:

- Each customer or supplier account is an independent running ledger owned by one business and one currency.
- Confirmed purchases, sales, payments, accepted returns, refunds, and approved adjustments affect the appropriate account through traceable financial entries.
- A confirmed payment may be recorded against the general running account without being assigned to a particular invoice.
- Payment allocation to a specific document is optional, not a prerequisite for recording or confirming a valid payment.
- If an allocation is created, it must not exceed the confirmed unallocated payment amount or the eligible document balance.
- An unallocated confirmed payment affects the contact's running account exactly once.
- Allocations are references explaining a payment's application; they must not create a second financial effect.
- The account balance is derived from posted financial ledger entries, not from the sum of invoice payment_status fields.
- The same external contact has separate account records for each business and currency.
- Customer and supplier account movements must preserve their direction and meaning; no automatic cross-business or cross-currency netting is allowed.
- Opening balances, payments, returns, refunds, and adjustments must be traceable to their source and approval.

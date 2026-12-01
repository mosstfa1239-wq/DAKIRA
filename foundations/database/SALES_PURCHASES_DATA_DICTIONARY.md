# DAKIRA - Sales, Purchases and Invoices Data Dictionary

## 1. Document Numbering

Table: document_sequences

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- document_type: VARCHAR(50), required.
- branch_id: UUID, nullable.
- prefix: VARCHAR(30), nullable.
- next_number: BIGINT, required.
- updated_at: TIMESTAMPTZ.

Rules:
- Document numbers are unique within their defined business scope.
- Sequence allocation must be concurrency-safe.
- Never reuse a posted document number.
- Draft documents may use temporary identifiers.

## 2. Sales

Table: sales

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- branch_id: UUID, nullable.
- warehouse_id: UUID, required.
- customer_id: UUID, nullable.
- invoice_number: VARCHAR(100), required.
- status: ENUM(draft, confirmed, posted, cancelled, reversed).
- payment_status: ENUM(unpaid, partially_paid, paid, refunded, partially_refunded).
- document_date: TIMESTAMPTZ, required.
- due_date: TIMESTAMPTZ, nullable.
- currency_code: VARCHAR(3), required.
- subtotal: NUMERIC(20,6), required.
- discount_total: NUMERIC(20,6), default zero.
- tax_total: NUMERIC(20,6), default zero.
- delivery_fee: NUMERIC(20,6), default zero.
- grand_total: NUMERIC(20,6), required.
- notes: TEXT, nullable.
- created_by: UUID, required.
- posted_by: UUID, nullable.
- posted_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Drafts may be edited.
- Posting locks the financial document against silent modification.
- Posting creates the applicable financial and accounting records atomically. Physical inventory movements occur only through the actual dispatch or receipt lifecycle; an immediate sale and dispatch may be one atomic operation with exactly one movement.
- Customer may be absent for walk-in sales.
- Total must be calculated by the server from validated line items.
- Invoice number must be unique in its business scope.

## 3. Sale Items

Table: sale_items

Fields:
- id: UUID, primary key.
- sale_id: UUID, required.
- product_id: UUID, required.
- description_snapshot: VARCHAR(250), required.
- unit_id: UUID, required.
- quantity: NUMERIC(20,6), required.
- unit_price: NUMERIC(20,6), required.
- discount_amount: NUMERIC(20,6), default zero.
- tax_amount: NUMERIC(20,6), default zero.
- line_total: NUMERIC(20,6), required.
- cost_snapshot: NUMERIC(20,6), nullable.

Rules:
- Preserve product name, unit and price at transaction time.
- Quantities and prices must be validated.
- Line totals are calculated server-side.
- Posted line items cannot be silently changed.

## 4. Purchase Invoices

Table: purchase_invoices

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- branch_id: UUID, nullable.
- warehouse_id: UUID, required.
- supplier_id: UUID, nullable.
- supplier_invoice_number: VARCHAR(120), nullable.
- internal_invoice_number: VARCHAR(100), required.
- status: ENUM(draft, under_review, confirmed, posted, cancelled, reversed).
- payment_status: ENUM(unpaid, partially_paid, paid, refunded, partially_refunded).
- document_date: TIMESTAMPTZ, required.
- due_date: TIMESTAMPTZ, nullable.
- currency_code: VARCHAR(3), required.
- subtotal: NUMERIC(20,6), required.
- discount_total: NUMERIC(20,6), default zero.
- tax_total: NUMERIC(20,6), default zero.
- additional_costs: NUMERIC(20,6), default zero.
- grand_total: NUMERIC(20,6), required.
- notes: TEXT, nullable.
- created_by: UUID, required.
- posted_by: UUID, nullable.
- posted_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Supplier may be an unregistered external contact.
- Supplier invoice number is not assumed globally unique.
- Support manual entry and OCR-assisted entry.
- OCR results require human review before posting.
- Posting creates the applicable accounting records atomically. Purchase stock-in is recorded only after actual receipt, inspection, and acceptance into the warehouse.
- Preserve original supplier document references.

## 5. Purchase Items

Table: purchase_items

Fields:
- id: UUID, primary key.
- purchase_invoice_id: UUID, required.
- product_id: UUID, required.
- description_snapshot: VARCHAR(250), required.
- unit_id: UUID, required.
- quantity: NUMERIC(20,6), required.
- unit_cost: NUMERIC(20,6), required.
- discount_amount: NUMERIC(20,6), default zero.
- tax_amount: NUMERIC(20,6), default zero.
- line_total: NUMERIC(20,6), required.
- landed_cost_allocation: NUMERIC(20,6), default zero.

Rules:
- Preserve original purchase price and unit.
- Additional purchase costs must have an explicit allocation policy.
- Do not overwrite historical costs when new purchases arrive.

## 6. Returns

Tables:
- sales_returns
- sales_return_items
- purchase_returns
- purchase_return_items

Sales returns:
- Reference original sales invoice.
- Support full and partial returns.
- Require return reason.
- Specify the destination warehouse.
- Create stock return movements after approval.
- Create financial credit adjustments.
- Track refunded, credited or pending refund status.

Purchase returns:
- Reference original purchase invoice.
- Support full and partial returns.
- Require return reason.
- Specify the source warehouse.
- Create stock outbound movements after approval.
- Create supplier credit adjustments.
- Track supplier refund or credit status.

Return items must preserve:
- Original product and unit.
- Original invoice item reference.
- Returned quantity.
- Approved quantity.
- Return price and reason.

## 7. Customer and Supplier References

- customer_id and supplier_id reference business-owned contact records.
- External contacts can be recorded without a DAKIRA account.
- Registered businesses may be linked only with verified consent.
- The buyer and seller maintain independent records.
- Shared invoice references do not grant unrestricted ledger access.

## 8. Payment Allocation

Table: payment_allocations

Fields:
- id: UUID, primary key.
- payment_id: UUID, required.
- document_type: VARCHAR(50), required.
- document_id: UUID, required.
- allocated_amount: NUMERIC(20,6), required.
- created_at: TIMESTAMPTZ.

Rules:
- Allocation must not exceed the confirmed unallocated payment.
- Allocation must not exceed the document outstanding balance.
- Document and payment currencies must match unless an explicit conversion record exists.
- Reallocation must preserve audit history.

## 9. Document Lifecycle

Draft:
- Editable.
- No final stock movement.
- No posted accounting entries.

Confirmed:
- Reviewed and ready for posting.
- Required permissions verified.

Posted:
- Applicable financial and accounting effects are committed atomically. Physical inventory effects are committed with the actual dispatch, receipt, or other authorized physical inventory event; an immediate sale and dispatch may share one atomic transaction.
- Document becomes immutable except through formal corrections.

Cancelled:
- Cancellation is allowed only under defined lifecycle rules.
- Posted documents require reversal or credit documents.

Reversed:
- Original remains visible.
- Reversal entries preserve history.

## 10. Transaction Integrity

Posting a sales invoice must atomically:
1. Validate business membership and permissions.
2. Validate warehouse ownership and each sale item's assigned warehouse.
3. Validate product ownership and applicable stock policy.
4. Calculate totals server-side.
5. Record balanced accounting entries and the applicable customer running-account effect or direct-settlement effect.
6. Update verified financial balance projections.
7. Mark the financial document posted.
8. Record audit events.

Physical sales stock-out is a separate physical event and occurs only when goods are actually dispatched from the source warehouse through an authorized dispatch process. The dispatch must reference the relevant sales invoice and sale items and create each stock movement exactly once.

For an immediate counter sale where invoice posting and physical dispatch occur together, both may be committed in one atomic transaction, with exactly one stock-out movement per dispatched quantity. For later dispatch, invoice posting must not deduct stock; the later dispatch transaction creates the physical movement.

Posting a purchase invoice must atomically record its applicable accounting entries and supplier payable effect. It does not by itself create incoming stock.

Physical purchase stock-in occurs only after actual receipt, inspection, and acceptance into the destination warehouse. The receipt transaction records accepted quantities and their inventory movements exactly once, linked to the purchase invoice and relevant purchase items. Received but uninspected, rejected, or disputed quantities must not become available stock.

If any operation within a given posting, dispatch, or receipt transaction fails, that transaction must roll back completely. Separate lifecycle events must not be falsely treated as one event.

## 11. Offline and Duplicate Protection

- Every client-created document has a stable UUID.
- Sync operation identifiers are unique.
- Posting is idempotent.
- Duplicate invoice submission cannot duplicate stock or accounting effects.
- Conflicts in posted financial documents require explicit resolution.
- Server remains authoritative for final posting.

## 12. Required Indexes

- Sales by business_id, document_date.
- Sales by customer_id and payment_status.
- Purchase invoices by business_id, document_date.
- Purchase invoices by supplier_id and payment_status.
- Unique internal invoice number within business scope.
- Sale items by sale_id.
- Purchase items by purchase_invoice_id.
- Returns by original document and status.
- Payment allocations by payment_id and document reference.

## Status

Sales, purchases, invoices and returns data dictionary documented.
Physical schema and posting engine are pending.
Automated financial and inventory integration tests are pending.


## 13. Authorized Sales Invoice Settlement Mode

Authoritative design clarification:

- Each sales invoice must have a settlement mode selected by an authorized user.
- Supported modes:
  - direct_settlement: the invoice is settled individually.
  - running_account: the invoice's financial effect is posted to the customer's general running account.
- The selected mode belongs to the individual invoice; it is not silently changed by later changes to business defaults.
- The responsible user, selection time, and any authorized pre-posting change must be auditable.
- After posting, changing the settlement mode is not an ordinary edit. It requires a specifically authorized, traceable correction process.
- In direct_settlement mode, final financial closure requires the full adjusted amount to be settled and applicable refunds or returns to be resolved.
- In running_account mode, the invoice may complete its operational lifecycle after required delivery and return procedures are complete, even while the customer still owes money.
- Closing the operational lifecycle of a running-account invoice does not mean that the customer has paid it. The outstanding amount remains in the customer's running account.
- Payments in running_account mode are recorded against the general account by default. Assigning a payment to an individual invoice is optional and must be explicitly requested.
- The system must distinguish document status, delivery status, return status, invoice settlement mode, and the contact's running-account balance.
- An invoice must never be marked paid merely because it was posted to a running account.
- For direct settlement, an accepted return that creates an amount owed back to the customer must be financially resolved. Any excess refund is returned to the customer and is not silently carried forward to a future invoice.
- The same payment, return, refund, or invoice must not create duplicate financial or inventory effects.

## 14. Physical Dispatch, Receipt and Inventory Posting

Authoritative design clarification:

- Creating, confirming, or posting a sales invoice alone does not prove that goods physically left the warehouse.
- A physical sales stock-out is recorded when goods are actually dispatched from the supplying warehouse.
- For an immediate counter sale where goods leave at the same time as the sale, invoice posting and dispatch may occur in one atomic transaction, with one stock movement only.
- For a sale dispatched later, the dispatch document creates the stock-out movement. Posting the invoice must not create a second stock-out.
- A purchase invoice alone does not prove that goods physically arrived. Incoming stock is recorded only through actual receipt and acceptance.
- Purchase receipt records must distinguish received, accepted, rejected, and outstanding quantities.
- A return request or approval does not change physical stock.
- Returned goods increase stock only after actual receipt, inspection, and acceptance into a specified warehouse.
- Rejected returned goods must be recorded separately and must not increase available stock.
- All physical movements must reference their source documents and be idempotent.

# DAKIRA - Database Relationships

## 1. Users and businesses
- User can own multiple businesses.
- User can join multiple businesses.
- Business can have multiple members.
- Business membership determines roles and permissions.
- Business types include shop, distributor, warehouse and wholesaler.
- One business may operate in multiple business categories.

## 2. Branches and warehouses
- Business has many branches.
- Business has many warehouses.
- Branch may contain multiple warehouses.
- Warehouse belongs to one business.
- Warehouse access is controlled by membership permissions.

## 3. Products and inventory
- Business owns its product records.
- Product can have multiple units and barcodes.
- Warehouse stores many products.
- Inventory movements record every stock increase or decrease.
- Inventory balance is calculated from movements and maintained as a verified projection.
- Stock corrections must preserve the original movement history.

## 4. Customers and suppliers
- Business maintains its own customer and supplier records.
- A contact may be another registered business.
- A business relationship requires explicit confirmation from both parties.
- Each business maintains its own independent financial account with the contact.

## 5. Sales and purchases
- Sale belongs to one business.
- Sale contains multiple sale items.
- Sale references its customer when applicable.
- Purchase invoice belongs to the purchasing business.
- Purchase invoice references its supplier when applicable.
- Purchase and sale documents may be linked between businesses only after authorization.
- Each side keeps its own accounting records.

## 6. Payments and accounting
- Payment belongs to one business.
- Payment may be allocated to one or multiple invoices.
- Every financial transaction has balanced accounting entries.
- Partial payments are supported.
- Account statements are derived from recorded transactions.
- Corrections create traceable reversal or adjustment entries.
- Confirmed payments cannot be silently edited or deleted.

## 7. Invoice memory
- Invoice image belongs to a business.
- OCR extraction belongs to an invoice image.
- Extracted items must be reviewed before posting.
- Posting a reviewed invoice creates the purchase document and stock movements.
- Reprocessing an image must not duplicate the invoice.

## 8. Commerce network
- Businesses may publish catalogs with permission.
- Catalog items reference the publisher's products.
- Price offers belong to the publishing business.
- Purchase requests connect requesting and supplying businesses.
- Sharing permissions define exactly which information is visible.

## 9. Offline synchronization
- Each device has a unique identifier.
- Each submitted operation has a unique UUID.
- Synchronization operations are idempotent.
- Conflicting financial operations require explicit resolution.
- The system must preserve operation history.

## 10. Tenant isolation
- Every business-owned record must carry business_id directly or through a verified parent relationship.
- Users can access business data only through authorized membership.
- Cross-business access requires explicit permission.
- Database access policies must enforce tenant isolation.
- Administrative access must be permission-based and audited.

## 11. Data integrity
- Use foreign keys for relationships.
- Use database transactions for financial posting.
- Use unique constraints to prevent duplicate invoices and operations where appropriate.
- Use decimal numeric types for monetary values, never floating-point types.
- Store timestamps consistently.
- Preserve audit history.

## Status
Relationship design documented.
No production tables or database connection created yet.


## 12. Running Accounts and Invoice Lifecycle

- Each business maintains an independent running account for each customer or supplier and currency.
- A sales invoice records its authorized settlement mode: direct_settlement or running_account.
- The settlement mode is selected per invoice and preserved in its audit history.
- A running-account invoice may complete its operational lifecycle while the customer's general account remains outstanding.
- Invoice operational status and contact account balance are separate concepts.
- Payments may affect the general contact account without being allocated to a particular invoice.
- Optional allocations must not create duplicate financial effects.
- Account statements must reconcile with posted accounting entries.

## 13. Physical Inventory Lifecycle

- Sales dispatch is the authoritative physical stock-out event.
- Purchase receipt and acceptance are the authoritative physical stock-in events.
- Invoice posting and dispatch/receipt may be one atomic operation when they happen together, but may not create duplicate movements.
- Returns affect physical inventory only after actual receipt, inspection, and acceptance.
- Every movement is linked to its source document and protected by idempotency rules.

## 14. Inventory Ownership Constraints and Indexes

- Business-owned inventory records must preserve business ownership
  through composite foreign keys wherever applicable.
- Child records must not reference products, warehouses, units,
  transfers, stock counts, reservations, or source documents owned
  by another business.
- SKU uniqueness is scoped to the owning business.
- Non-null barcode uniqueness is scoped to the owning business
  and the applicable barcode namespace.
- A product may have multiple barcode records where supported by
  the product-barcode relation.
- Product unit conversion pairs are unique per business, product,
  from_unit, and to_unit, preserving conversion direction.
- A product may appear only once as a line in a stock-count document.
- A product may appear only once as a line in a transfer document.
  Multiple partial dispatch and receipt events remain valid.
- operation_id is unique across all logical state-changing
  operations within a business, regardless of operation type
  or device, as defined by DR-026.
- Historical inventory and financial references use restrictive
  deletion behavior. Posted records must not be cascade-deleted.
- Archived or inactive states are used instead of deleting records
  referenced by historical transactions.
- Inventory indexes must support business-scoped lookups for
  balances, warehouse movement history, product movement history,
  operation identifiers, transfers, stock counts, reservations,
  and source documents.
- PostgreSQL composite foreign keys, unique constraints, check
  constraints, partial unique indexes, and exact NUMERIC types
  must be used where appropriate.
- Indexes must be validated against representative query plans
  after the physical schema and realistic test data exist.
- These database constraints complement, but do not replace,
  application authorization, validation, tenant isolation, and
  audit logging.



## 15. Inventory Condition Tracking

- Inventory condition events belong to one business, product, and warehouse.
- Each condition event records the prior and resulting condition,
  quantity, actor, timestamp, reason, and optional source-document reference.
- Condition events are append-only and use operation identity for
  idempotent state-changing operations.
- Inventory balance projections retain total physical quantity and
  separate sellable, quarantined, damaged, and reserved quantities.
- The sum of the three non-negative physical condition quantities equals
  max(quantity_on_hand, 0). A negative stock position represents a deficit,
  not physically present goods.
- Available quantity equals sellable quantity minus reserved quantity.
- Physical write-off movements reduce total physical quantity;
  condition reclassification events do not.
- Foreign keys and unique/index constraints must include business ownership
  wherever required to enforce tenant isolation.

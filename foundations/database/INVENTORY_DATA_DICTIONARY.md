# DAKIRA - Products and Inventory Data Dictionary

## 1. Product Categories

Table: product_categories

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- parent_id: UUID, nullable, self-reference.
- name: VARCHAR(150), required.
- code: VARCHAR(80), nullable.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Categories belong to one business.
- Support nested categories.
- Prevent circular parent relationships.
- Category deletion must not erase product history.

## 2. Products

Table: products

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- category_id: UUID, nullable.
- sku: VARCHAR(100), nullable.
- name: VARCHAR(200), required.
- description: TEXT, nullable.
- base_unit_id: UUID, required.
- purchase_price: NUMERIC(20,6), nullable.
- sale_price: NUMERIC(20,6), nullable.
- currency_code: VARCHAR(3), nullable.
- is_active: BOOLEAN, default true.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Product records are owned by one business.
- SKU uniqueness is scoped to the business.
- Prices are defaults, not historical transaction prices.
- Historical invoice prices never change when product prices change.
- Products cannot be physically deleted after being used in transactions.

## 3. Product Units

Tables:
- units
- product_unit_conversions

units fields:
- id: UUID, primary key.
- code: VARCHAR(40), unique.
- name_ar: VARCHAR(80), required.
- name_en: VARCHAR(80), nullable.

Initial units:
- piece
- box
- carton
- kilogram
- gram
- liter
- meter
- pack

product_unit_conversions fields:
- id: UUID, primary key.
- product_id: UUID, required.
- from_unit_id: UUID, required.
- to_unit_id: UUID, required.
- conversion_factor: NUMERIC(20,8), required.
- created_at: TIMESTAMPTZ.

Rules:
- Conversion factor must be greater than zero.
- Conversions must be explicit per product when needed.
- Avoid assuming all cartons contain the same quantity.
- Preserve the unit and quantity used on historical documents.

## 4. Product Barcodes

Table: product_barcodes

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- product_id: UUID, required.
- barcode_value: VARCHAR(120), required.
- barcode_type: VARCHAR(40), nullable.
- unit_id: UUID, nullable.
- created_at: TIMESTAMPTZ.

Rules:
- Barcode uniqueness is scoped to the business unless a verified global catalog is introduced.
- One product may have multiple barcodes.
- Barcode scanning must resolve the correct product and unit.

## 5. Branches

Table: business_branches

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- name: VARCHAR(150), required.
- address: TEXT, nullable.
- phone: VARCHAR(40), nullable.
- is_active: BOOLEAN, default true.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Branch belongs to one business.
- Branch data is isolated by business.
- Deactivated branches retain historical records.

## 6. Warehouses

Table: warehouses

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- branch_id: UUID, nullable.
- name: VARCHAR(150), required.
- warehouse_type: ENUM(main, branch, storage, transit).
- is_active: BOOLEAN, default true.
- created_at: TIMESTAMPTZ.
- updated_at: TIMESTAMPTZ.

Rules:
- Warehouse belongs to one business.
- Branch and warehouse must belong to the same business.
- Transit warehouses represent stock in transfer.
- Deactivated warehouses retain their history.

## 7. Inventory Movements

Table: inventory_movements

Purpose:
- Preserve the immutable physical history of inventory increases
  and decreases.
- Record only actual physical stock events, not reservations,
  order requests, or commercial approvals.

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- product_id: UUID, required.
- warehouse_id: UUID, required; the affected physical warehouse.
- movement_type: ENUM(opening, purchase, sale, return_in, return_out, transfer_in, transfer_out, adjustment_in, adjustment_out, write_off).
- quantity: NUMERIC(20,6), required and strictly positive.
- unit_id: UUID, required; must be a valid unit for the product.
- base_quantity: NUMERIC(20,6), required and strictly positive.
- unit_cost: NUMERIC(20,6), nullable only where the approved costing
  rules permit it.
- source_document_type: VARCHAR(80), nullable.
- source_document_id: UUID, nullable.
- transfer_id: UUID, nullable; required for transfer movements.
- transfer_line_id: UUID, nullable; required for transfer movements.
- original_movement_id: UUID, nullable; references the movement
  being corrected when this is a compensating movement.
- operation_id: UUID, required for logical state-changing posting
  operations and governed by DR-026.
- created_by: UUID, required.
- created_at: TIMESTAMPTZ, required.

Movement direction:
- opening: increase.
- purchase: increase after actual accepted receipt.
- sale: decrease at actual physical dispatch.
- return_in: increase after actual customer-return receipt,
  inspection, and acceptance into saleable stock.
- return_out: decrease at actual supplier-return dispatch.
- transfer_out: decrease source warehouse stock and increase
  linked in-transit quantity atomically.
- transfer_in: decrease linked in-transit quantity and increase
  destination warehouse stock atomically after accepted receipt.
- adjustment_in: increase through an authorized documented
  adjustment or approved stock-count surplus.
- adjustment_out: decrease through an authorized documented
  adjustment or approved stock-count shortage.
- write_off: decrease total physical on-hand stock only when goods
  are physically disposed of, destroyed, or confirmed lost, through
  an authorized and audited operation.

Rules:
- quantity and base_quantity must be positive; movement_type
  determines direction.
- warehouse_id identifies the affected warehouse. For transfer_out
  it is the source warehouse; for transfer_in it is the destination.
- Every movement must have a valid business, product, unit,
  warehouse, and authorized actor.
- Product, unit, warehouse, transfer, and source-document ownership
  must be consistent with business_id.
- Transfer movements require valid transfer and transfer-line
  references. In-transit quantities are tracked by the transfer
  lifecycle and are not saleable or reservable warehouse stock.
- A transfer must preserve the dispatched in-transit quantity and
  carrying value until accepted receipt or an authorized loss/
  discrepancy resolution.
- Reservations and reservation releases are not movement types
  and do not change quantity_on_hand.
- Condition changes are recorded in inventory_condition_events,
  not as physical inbound or outbound movements.
- write_off is reserved for actual physical disposal or confirmed loss.
- Stock-count surplus and shortage use adjustment_in and
  adjustment_out respectively, linked to the approved count.
- Posted movements cannot be silently edited or deleted.
- Corrections create compensating movements linked to the
  original movement and an authorized reason.
- Movement, balance projection, transfer transit effects, costing,
  accounting effects, and source-document links must post atomically
  where applicable.
- Duplicate operation IDs must not post twice; follow DR-026.
- Physical dispatch and receipt must follow DR-031.
- Stock costing must follow DR-027.
- Stock-count posting and warehouse freeze behavior must follow DR-025.
- Stock balance is calculated from authoritative movements and
  may be cached as a verified rebuildable projection.
- Exact decimal arithmetic is mandatory; floating-point arithmetic
  is prohibited for quantities and costs.

## 8. Inventory Balances

Table: inventory_balances

Purpose:
- Maintain a verified, rebuildable balance projection for each business, product, and warehouse.
- This table is not the authoritative source of physical movement or reservation history.

Fields:
- id: UUID, primary key.
- business_id: UUID, required.
- product_id: UUID, required.
- warehouse_id: UUID, required.
- quantity_on_hand: NUMERIC(20,6), default zero; net stock position reconstructed from posted physical movements. It may be negative only under the authorized negative-stock policy. A negative value represents a stock deficit, not physically present goods.
- quantity_sellable: NUMERIC(20,6), default zero; physical quantity currently approved for sale.
- quantity_quarantined: NUMERIC(20,6), default zero; physical quantity held for inspection or review and unavailable for sale or reservation.
- quantity_damaged: NUMERIC(20,6), default zero; physical quantity classified as damaged but not yet physically written off.
- quantity_reserved: NUMERIC(20,6), default zero; outstanding reservations against sellable stock.
- quantity_available: derived as quantity_sellable - quantity_reserved; never independently editable.
- updated_at: TIMESTAMPTZ.

Authoritative sources:
- quantity_on_hand is reconstructed from immutable physical inventory movements.
- Sellable, quarantined, and damaged quantities are reconstructed from physical movements and append-only inventory condition events.
- The sum of quantity_sellable, quantity_quarantined, and quantity_damaged must equal max(quantity_on_hand, 0).
- quantity_reserved is reconstructed from reservation records and append-only reservation event history.
- inventory_balances is a verified projection that can be reconciled and rebuilt from those sources.

Constraints:
- Unique (business_id, product_id, warehouse_id).
- quantity_on_hand cannot become negative unless the business has explicitly enabled the audited negative-stock policy.
- quantity_reserved must not exceed quantity_sellable. If quantity_sellable is zero, quantity_reserved must be zero.
- quantity_available must always equal quantity_sellable - quantity_reserved.
- All condition quantities must be non-negative.
- The sum of sellable, quarantined, and damaged quantities must equal max(quantity_on_hand, 0).
- Balance updates must be atomic with the corresponding physical movement or reservation event.
- A balance must be reconcilable and rebuildable from its authoritative records.


## 8.1 Inventory Condition Tracking


### Negative Stock and Physical Condition Reconciliation — approved clarification

- quantity_on_hand is the signed stock position derived from posted physical
  movements. Negative values are permitted only under the authorized
  negative-stock policy.
- The negative deficit is derived as max(-quantity_on_hand, 0); it is not
  a physical inventory condition and is not reservable.
- quantity_sellable, quantity_quarantined, and quantity_damaged are
  non-negative physical condition quantities.
- Their sum must equal max(quantity_on_hand, 0).
- When quantity_on_hand is zero or negative, all physical condition
  quantities and quantity_reserved must be zero.
- quantity_reserved must never exceed quantity_sellable.
- quantity_available = quantity_sellable - quantity_reserved.
- When an accepted receipt arrives against a negative stock position,
  it first clears the negative deficit under DR-027. Only the quantity
  remaining after the deficit is fully cleared enters a physical condition
  category in the receiving warehouse.
- This reconciliation must be applied atomically with the movement,
  costing, balance projection, and accounting effects.


Logical records required:
- `inventory_condition_events`: append-only history of condition changes.
- Condition quantities are maintained as verified, rebuildable projections
  within the inventory balance model.

Supported condition states:
- `sellable`: inspected and approved for sale.
- `quarantined`: physically present but awaiting inspection, investigation,
  or an authorized disposition.
- `damaged`: physically present but not approved for sale.

Rules:
- A condition change does not by itself increase or decrease total
  physical quantity_on_hand.
- Moving goods from sellable to quarantined or damaged reduces
  quantity_sellable and increases the corresponding condition quantity.
- Releasing goods from quarantine requires an authorized inspection result
  and a recorded condition event.
- Damaged or quarantined goods cannot be sold, reserved, or dispatched
  as ordinary saleable stock.
- Physical disposal or confirmed physical loss requires a separate
  `write_off` movement, with authorization, reason, actor, timestamp,
  cost treatment, and source reference.
- Every condition event preserves business, product, warehouse,
  quantity, prior condition, new condition, actor, timestamp, reason,
  and source document where applicable.
- Condition events are append-only; corrections require a compensating
  condition event and audit trail.
- Condition changes, condition-balance projections, reservation checks,
  and any related accounting effects must be transactionally consistent.
- A condition change must not silently release or create reservations.
- Only sellable stock may support new reservations or physical sales dispatch.

## 9. Stock Transfers

Logical records required:
- `stock_transfers`: transfer header and business-level lifecycle.
- Transfer items: requested products, quantities and units.
- Dispatch events and dispatch items: supports multiple dispatches per transfer.
- Receipt events and receipt items: supports multiple partial receipts per transfer.
- Discrepancy records: shortages, damage, excess and unexplained differences.
- Transfer event/audit history: approvals, dispatches, receipts, cancellations and resolutions.

The exact physical table names, columns, foreign keys, indexes and constraints must be finalized during physical schema design. A single `quantity_sent` or `quantity_received` field on the transfer header or item must not replace the individual dispatch and receipt event history.

### Transfer header lifecycle
Allowed states:
- `draft`
- `approved`
- `in_progress`
- `reconciliation_pending`
- `completed`
- `cancelled`

State rules:
- `draft` and `approved` have no physical stock effect.
- `in_progress` applies after dispatch starts while dispatched quantities or planned transfer activity remain to be settled.
- `reconciliation_pending` applies when routine dispatch/receipt activity is finished but discrepancies remain unresolved.
- `completed` requires zero transit quantity, no unresolved discrepancies, and explicit handling of every requested quantity.
- `cancelled` applies to cancellation before any dispatch only.

### Physical stock rules
- Source and destination must be different warehouses belonging to the same business.
- Dispatch reduces source on-hand quantity and increases transfer transit quantity exactly once.
- Multiple dispatch events are supported for one transfer.
- Physical receipt is recorded in one or more receipt events.
- Only inspected and accepted receipt quantities move from transit into available destination stock.
- Receipt quantities cannot exceed outstanding dispatched quantities.
- Transit quantities remain linked to their transfer and product and are not available for sale.
- Quantities reserved for other operations cannot be dispatched through a transfer.

### Partial cancellation
- Before dispatch, the entire transfer may be cancelled with an authorized reason.
- After dispatch, only the undispatched remainder may be cancelled through an audited event.
- Previously dispatched quantities remain recorded and must still be received or formally resolved.
- Cancelling the remainder must not erase dispatches or force the transfer into the fully cancelled state.

### Discrepancies
- Shortages, damaged goods, excess quantities and unexplained differences must have separate records.
- Excess is not automatically accepted into available stock.
- Damaged and unaccepted goods remain unavailable for sale until an authorized disposition.
- Confirmed losses require an authorized physical loss/adjustment movement.
- The transfer cannot be completed while transit quantities or unresolved discrepancies remain.

### Quantity and audit integrity
- Preserve entered quantity, entered unit, base quantity and conversion-factor snapshot.
- Preserve every dispatch, receipt, cancellation and discrepancy-resolution event.
- Use exact numeric quantities.
- Dispatch and receipt posting must be atomic, concurrency-safe and idempotent.
- Never erase physical movement history; corrections require compensating, audited events.

Implementation and automated tests are pending.

## 10. Stock Counts

Tables:
- stock_counts
- stock_count_items
- stock_count_recounts (or an equivalent append-only recount history structure)

stock_counts fields:
- id: UUID, primary key.
- business_id: UUID, required.
- warehouse_id: UUID, required.
- status: ENUM(draft, counting, review, approved, cancelled).
- counting_mode: ENUM(concurrent_movements, warehouse_frozen), required.
- snapshot_at: TIMESTAMPTZ, required once counting starts.
- counted_by: UUID, nullable.
- approved_by: UUID, nullable.
- started_at: TIMESTAMPTZ, nullable.
- completed_at: TIMESTAMPTZ, nullable.
- approved_at: TIMESTAMPTZ, nullable.
- cancelled_at: TIMESTAMPTZ, nullable.
- created_at: TIMESTAMPTZ.

stock_count_items fields:
- id: UUID, primary key.
- stock_count_id: UUID, required.
- product_id: UUID, required.
- snapshot_expected_quantity: NUMERIC(20,6), required.
- expected_quantity_at_count: NUMERIC(20,6), nullable until counted.
- counted_quantity: NUMERIC(20,6), nullable.
- difference_quantity: NUMERIC(20,6), nullable.
- counted_unit_id: UUID, nullable as appropriate.
- conversion_factor_snapshot: NUMERIC(20,8), nullable as appropriate.
- counted_at: TIMESTAMPTZ, nullable.
- counted_by: UUID, nullable.

Rules:
- The authorized user selects either concurrent_movements or warehouse_frozen mode.
- Preserve the original warehouse stock snapshot and its timestamp.
- In concurrent_movements mode, calculate expected quantity at each item's server-recorded count time using the snapshot and all posted physical movements through that time.
- Movements posted after an item's count time must not change that item's recorded count result.
- In warehouse_frozen mode, block all physical movement posting into or out of the counted warehouse until approval or cancellation safely releases the freeze.
- Other warehouses of the same business remain operational.
- Documents may be prepared during a freeze, but physical stock posting is blocked.
- New incoming goods remain in pending receipt or staging and are not included in the frozen count.
- Pending receipts may be posted after the freeze is released through the normal receipt process.
- Reservation events remain subject to reservation rules; physical fulfillment and dispatch cannot bypass the freeze.
- Prevent more than one conflicting active frozen count for the same warehouse.
- Preserve zero-count results explicitly.
- A product not counted remains uncounted and is never silently assigned zero.
- Unexpectedly discovered products are recorded for review.
- Preserve counted unit, conversion factor snapshot, count timestamp and counted quantity.
- Calculate expected quantities and differences on the server/database, not from client-submitted calculations.
- Recounts and corrections must preserve previous results in an append-only history.
- Approved counts create authorized adjustment movements exactly once.
- Approval requires permission and must be atomic and idempotent.
- During frozen-count approval, only the internal authorized adjustment generated by that count may post while the freeze is active.
- The adjustment movement, balance projection update, count approval and freeze release must commit atomically.
- No ordinary inventory operation may bypass the warehouse freeze through this exception.
- If the approval transaction fails, the adjustment and approval are rolled back and the warehouse remains frozen.
- Cancellation creates no adjustment movements and safely releases any freeze.
- Count history and audit records cannot be silently deleted or overwritten.

## 11. Inventory Reservations

Purpose:
- Reserve goods for eligible accepted orders or authorized manual purposes.
- Prevent selling the same available stock twice.
- Reservations do not expire automatically and have no automatic time-based release.
- A reservation remains active until an authorized user explicitly fulfills, releases, or cancels the applicable quantity.
- Cancellation of an order does not silently release reserved quantities; any remaining reservation must be explicitly released through an audited reservation event.
- Reservation creation increases quantity_reserved and reduces derived quantity_available without changing quantity_on_hand.
- Reservation creation, fulfillment, release, and cancellation update the reservation balance projection atomically with their append-only reservation events.
- Reservation balance changes must use concurrency-safe locking or an equivalent mechanism and must revalidate the available stock inside the transaction.
- quantity_reserved must not exceed quantity_sellable. If quantity_sellable is zero, quantity_reserved must be zero.
- Partial fulfillment and partial release are supported.
- Fulfillment requires an approved source document and actual dispatch or authorized inventory issue.
- Physical stock-out is recorded exactly once through the corresponding inventory movement.
- Reservation creation, fulfillment, release, and cancellation are recorded in the append-only reservation event history.
- Reservation events are not physical inventory movements.

## 12. Required indexes and constraints

- Index products by business_id and name.
- Unique business_id and SKU when SKU exists.
- Unique business_id and barcode_value.
- Index movements by business_id, product_id and created_at.
- Index movements by warehouse_id and created_at.
- Unique operation_id where applicable.
- Index balances by business_id and warehouse_id.
- Index transfers by status and created_at.
- Validate all foreign keys and tenant ownership.

## 13. Inventory integrity

- Use database transactions for stock posting and reservation balance updates.
- Update physical balance projections atomically with their corresponding inventory movements.
- Update reserved balance projections atomically with their corresponding reservation events.
- Use row-level locks or an equivalent concurrency-safe mechanism when validating and changing affected balances.
- Acquire multiple balance locks in a stable deterministic order.
- Prevent duplicate movement and reservation effects through operation idempotency.
- Never silently overwrite stock history or reservation event history.
- Reconcile quantity_on_hand against physical inventory movements.
- Reconcile quantity_reserved against outstanding reservation records and append-only reservation events.
- Derive quantity_available as quantity_sellable minus quantity_reserved; never maintain it as an independently editable value.
- Reject negative stock by default; any business-level exception must be explicitly enabled, authorized, and audited.
- Enabling negative stock must never bypass reservation integrity. A movement must be rejected if it would make quantity_reserved exceed quantity_sellable. Any required reservation release must be explicit, authorized, and audited.
- Detect projection mismatches and investigate them before controlled reconstruction or correction.
- Rebuild balance projections only from authoritative records, using a concurrency-safe procedure.
- Preserve all original records during reconciliation and reconstruction.
- Support fractional quantities where product units require them.
- Preserve the original unit and conversion factor used.
- Never use floating-point types for stock or monetary values.
- Offline synchronization must handle duplicate and conflicting movements safely.

## Status

Products and inventory data dictionary documented.
Physical schema and stock engine are pending.
Automated inventory tests are pending.


## 14. Authoritative Physical Movement Timing

- A sales invoice does not automatically prove physical dispatch.
- Stock is deducted when goods actually leave the source warehouse through an authorized dispatch.
- If a sale is completed and dispatched immediately, invoice posting and dispatch may be one atomic operation and must create exactly one stock-out movement.
- If dispatch occurs later, the dispatch record creates the movement; invoice posting must not deduct the same quantity again.
- A purchase invoice does not automatically prove physical receipt.
- Stock becomes available only after actual receipt, inspection, and acceptance into the destination warehouse.
- Received but not yet inspected, rejected, or disputed quantities must not be treated as available stock.
- A return request or approval does not increase stock.
- Returned goods increase stock only after physical receipt, inspection, and acceptance.
- All movements must reference their source documents, preserve their audit history, and prevent duplicate posting.

## 15. Inventory Costing Policy

### Costing configuration
- Each business has its own inventory costing method and base valuation currency.
- Moving weighted average is the default method.
- The weighted average is maintained independently for each product and warehouse.
- Future FIFO support must be possible without rewriting historical inventory movements or documents.
- Costing method changes require authorization, reason, actor, timestamp and effective date.
- Historical posted cost snapshots are immutable.

### Cost basis and precision
- Cost-bearing physical movements preserve unit_cost and total carrying cost snapshots.
- Use exact NUMERIC values, never floating-point values.
- Quantity and unit cost precision must support at least six decimal places, subject to final schema review.
- Do not round intermediate weighted-average calculations prematurely.
- Final monetary postings follow the currency's minor-unit precision and documented rounding policy.
- The base inventory valuation currency and applied exchange-rate details must be preserved.

### Weighted average
- For accepted inbound stock, calculate the new average from the previous on-hand quantity and average cost plus the accepted quantity and its inbound unit cost, divided by the resulting on-hand quantity.
- Recalculate only after actual receipt, inspection and acceptance.
- Partial receipts are costed independently at their own posting times.
- Reservations do not change physical on-hand quantity or unit cost.
- Rejected, disputed and unreceived goods do not enter available stock or the weighted-average calculation.

### Purchase and landed cost
- Purchase discounts reduce acquisition cost.
- Directly attributable freight, loading, customs and similar acquisition costs are included.
- General administrative expenses are excluded.
- Default allocation is proportional to net purchase value.
- Allocation by quantity, weight or volume is supported when explicitly selected.
- Preserve the allocation method and allocated amount per item.
- Recoverable taxes are excluded; non-recoverable directly attributable taxes are included.
- Late landed costs reference the original receipt and are allocated between remaining inventory and previously sold or disposed quantities.
- The remaining portion adjusts inventory valuation; the sold portion adjusts cost of goods sold; other disposed portions adjust their corresponding expense or loss.
- Late cost adjustments must be auditable and must not silently rewrite historical documents.

### Returns and losses
- Purchase returns use the original receipt cost, including allocated landed costs.
- Accepted sales returns use the original cost snapshot of the sold goods.
- Sales returns enter the warehouse that physically receives and accepts them; its weighted average is recalculated after receipt.
- Rejected or damaged returned goods do not enter available saleable stock.
- Damage and count shortages use the applicable warehouse carrying cost and create documented loss treatment.
- Count surpluses require an authorized documented cost basis; no automatic invented cost is allowed.
- Corrections use compensating or adjustment movements and preserve original history.

### Transfers and transit
- Transfer dispatch uses the source warehouse's average cost at dispatch time.
- The carrying value moves to a separately identifiable inventory-in-transit balance.
- Accepted receipt moves the same carrying value into the destination warehouse.
- The destination average is recalculated after receipt.
- Internal transfers create no profit or loss.
- Preserve cost snapshots for partial dispatches and receipts.
- Transit stock remains unavailable for sale until accepted at destination.
- Transit losses use the original carrying cost of affected quantities.

### Sales and negative stock
- Cost of goods sold is fixed at actual dispatch using the source warehouse average at that time.
- If invoice posting and dispatch are atomic, cost is fixed in the same transaction.
- Preserve historical cost snapshots per dispatched item.
- Later purchases must not rewrite posted sales costs.
- Negative stock is disabled by default and requires explicit authorized audited enablement.
- If allowed, use the last reliable average provisionally; if none exists, require an authorized provisional cost.
- Later receipts do not silently rewrite old sales costs. Differences require auditable cost adjustments.

### Negative-stock receipt clearing

Negative-stock receipt clearing rule - APPROVED

- An accepted receipt first covers any existing negative on-hand quantity for the same product and warehouse.
- Compare the actual receipt cost of the clearing quantity with the provisional cost previously assigned to the negative issue.
- Record the difference through an auditable cost adjustment; never silently rewrite historical sales or movement costs.
- Only the quantity remaining after the negative balance is fully cleared enters positive inventory.
- The remaining quantity enters at actual accepted receipt cost and establishes or contributes to the moving weighted average.
- If the receipt does not fully clear the negative balance, the remaining quantity stays negative; do not calculate a positive weighted average from a negative or zero resulting quantity.
- Preserve provisional cost, actual receipt cost, cleared quantity, difference and audit references.
- Clearing, adjustment, movement, balance and accounting effects must be atomic and idempotent.

### Currency, time and accounting integrity
- Foreign-currency acquisition costs are converted at the approved rate applicable at accepted receipt.
- Preserve original amount, currency, exchange rate, source and rate date.
- Later settlement exchange differences are accounted for separately and do not automatically change inventory cost.
- Preserve effective event time, recording time and approval/posting time separately.
- Backdated operations must not silently recalculate historical posted costs.
- Closed-period changes require authorized reopening or an auditable adjustment in an open period.
- Cost calculation, inventory movement, balance projection and corresponding accounting posting must be atomic and idempotent.
- Use concurrency-safe handling for simultaneous cost-affecting operations.
- Reconcile cost valuation against authoritative movement and accounting records.

Implementation and automated costing tests are pending.

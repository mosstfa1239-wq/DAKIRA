# DAKIRA Accounting Rules

## 1. Independent ledgers
- Every business has its own accounting ledger.
- No business can directly modify another business ledger.
- Linked commercial documents do not merge accounting records.
- Each party independently confirms its financial records.

## 2. Double-entry accounting
- Every posted financial transaction creates balanced journal entries.
- Total debits must equal total credits.
- Journal entries cannot be silently deleted or overwritten.
- Corrections use reversal and adjustment entries.

## 3. Purchase example
- Invoice total: 1,000,000.
- Payment: 400,000.
- Outstanding balance: 600,000.
- The buyer records its own payable.
- The supplier records its own receivable.
- Both records reference the shared document when authorized.

## 4. Partial and advance payments
- Support partial payments.
- Support full payments.
- Support advance payments.
- Support unapplied payments.
- Allocate payments to invoices explicitly.
- Prevent allocating more than the available payment amount.
- Track payment date, method, reference and confirmation status.

## 5. Returns and adjustments
- Returns create separate credit documents.
- Original invoices remain unchanged.
- Stock movements are recorded for returned goods.
- Financial adjustments reference their original documents.
- Partial returns are supported.

## 6. Payment verification
- Uploaded receipts are evidence, not proof of settlement.
- Shared payment links do not confirm receipt.
- Payment confirmation requires authorized verification.
- Record who verified the payment and when.
- Unverified payments must not reduce confirmed outstanding balances.

## 7. Currencies
- Each financial document specifies its currency.
- Never combine amounts from different currencies without an explicit exchange rate.
- Preserve the original amount and currency.
- Store the applied exchange rate and its source when conversion occurs.

## 8. Financial periods
- Support daily, monthly and yearly reports.
- Preserve historical transactions.
- Period closing must not erase records.
- Reopening a closed period requires authorization and an audit record.

## 9. Audit requirements
- Record the actor, timestamp, action and reason.
- Record original and corrected references.
- Restrict sensitive financial operations by permission.
- Maintain a traceable history of every posted transaction.

## 10. Accounting integrity
- Use exact decimal monetary values.
- Use database transactions for posting.
- Enforce balanced journal entries.
- Prevent duplicate financial posting.
- Reconcile payment allocations and invoice balances.
- Never calculate financial balances using AI-generated guesses.

## Status
Accounting rules documented.
Implementation and automated accounting tests are pending.


## 11. Running Account and Invoice Settlement Modes

- The authorized user selects the settlement mode for each sales invoice.
- direct_settlement means the invoice is financially settled on its own terms.
- running_account means the invoice's financial effect is added to the customer's general running account.
- In running_account mode, operational completion of the invoice does not mean that the customer's account balance is zero.
- Confirmed payments may reduce the general running-account balance without allocation to a particular invoice.
- Invoice-level allocation is optional and must never duplicate the payment's accounting effect.
- The contact account statement and the general ledger must reconcile.
- The selected mode, selecting user, timestamp, and authorized changes must be auditable.
- Posted settlement modes cannot be silently changed.
- Delivery, returns, refunds, and financial settlement remain distinct lifecycle concerns.

## 12. Physical Inventory Events

- Sales stock leaves the warehouse at actual dispatch, not merely because an invoice was created or posted.
- Purchase stock enters available inventory only after actual receipt, inspection, and acceptance.
- An immediate sale may combine invoice posting and dispatch atomically, but must create only one stock movement.
- A later dispatch creates the stock movement through its dispatch record; invoice posting must not deduct stock again.
- Return approval alone does not increase stock. Physical receipt and acceptance are required.
- Each physical movement must be linked to its source document and protected against duplicate posting.

## 13. Inventory Cost Accounting

- Inventory valuation uses the costing method configured for the business; moving weighted average is the default.
- Moving weighted average is calculated independently for each product and warehouse.
- Cost of goods sold is recognized at actual physical dispatch using the source warehouse's average cost at dispatch time.
- The inventory reduction and cost-of-goods-sold journal posting must be atomic.
- Preserve historical cost snapshots for posted sales and inventory movements.
- Accepted purchase receipts increase inventory at acquisition cost including eligible allocated landed costs.
- Purchase returns reverse the original receipt cost and its allocated landed-cost share.
- Accepted sales returns reverse the original sale's cost of goods sold using its original cost snapshot; the physical return enters the receiving warehouse at that cost.
- Damaged goods and count shortages are recognized as inventory losses at the applicable carrying cost.
- Count surpluses require an authorized and documented cost basis.
- Internal warehouse transfers move carrying value between source, transit and destination inventory accounts without creating revenue, profit or loss.
- Confirmed transit losses are recognized at the original carrying cost of the affected goods.
- Late landed costs are allocated between remaining inventory, previously sold quantities and other disposed quantities. The sold portion adjusts cost of goods sold; the remaining portion adjusts inventory valuation.
- Foreign-currency acquisition costs use the approved exchange rate at accepted receipt. Later settlement exchange differences are recorded separately and do not automatically rewrite inventory cost.
- Negative-stock provisional costs and later differences require authorized, traceable cost adjustments.
- When a receipt clears previously issued negative stock, compare actual receipt cost with the provisional cost used for the earlier issue and record the difference as an auditable cost-of-goods-sold and/or inventory valuation adjustment, as applicable.
- The receipt quantity that clears the negative balance does not create positive inventory. Only any remaining quantity enters inventory at actual accepted receipt cost.
- Historical sale costs and posted journal entries are not silently rewritten; the clearing adjustment must be separately traceable and atomic with the receipt posting.


- Backdated cost information must not silently rewrite posted historical journal entries. Adjustments must preserve original references and recording dates.
- Cost adjustments, inventory movements and journal entries must be atomic, balanced and idempotent.
- Closed accounting periods cannot be silently changed. Reopening requires authorization and audit history.
- All inventory valuation and accounting amounts use exact decimal arithmetic and the applicable currency rounding policy.
- Historical journal entries and cost snapshots must remain traceable and reconcilable.

Implementation and automated accounting tests are pending.

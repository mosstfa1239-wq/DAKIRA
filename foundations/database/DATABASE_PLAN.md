# DAKIRA Database Architecture

## 1. Core principles
- PostgreSQL as the central relational database.
- UUID identifiers.
- Every business has isolated data.
- A user may belong to multiple businesses.
- A business may have multiple branches and warehouses.
- Financial records must be auditable.
- Financial corrections must preserve history.
- Offline synchronization must prevent duplicate operations.

## 2. Identity and access
- users
- user_sessions
- businesses
- business_members
- roles
- permissions
- role_permissions
- invitations

## 3. Business structure
- business_branches
- warehouses
- warehouse_members

## 4. Products and inventory
- products
- product_categories
- product_units
- product_barcodes
- inventory_balances
- inventory_movements
- stock_adjustments
- stock_counts

## 5. Customers and suppliers
- customers
- suppliers
- business_contacts
- contact_relationships

## 6. Sales and purchases
- sales
- sale_items
- purchase_invoices
- purchase_items
- returns
- return_items
- orders
- order_items

## 7. Accounting
- accounts
- financial_transactions
- transaction_entries
- payments
- payment_allocations
- expenses
- account_statements
- audit_logs

## 8. Invoice memory
- invoice_images
- invoice_extractions
- invoice_extraction_items
- invoice_review_events

## 9. Commerce network
- supplier_catalogs
- supplier_catalog_items
- price_offers
- purchase_requests
- business_links
- data_sharing_permissions

## 10. Payments and receipts
- payment_methods
- receiving_profiles
- payment_receipts
- payment_verifications

## 11. Offline synchronization
- sync_devices
- sync_operations
- sync_conflicts
- sync_checkpoints

## 12. AI and notifications
- assistant_conversations
- assistant_messages
- notifications
- notification_preferences

## 13. Administration and support
- support_tickets
- support_messages
- system_events
- admin_actions

## 14. Required financial safeguards
- No silent deletion of financial records.
- Corrections must create auditable records.
- Every financial transaction must balance.
- Payment receipt images do not prove payment.
- Payment confirmation requires verification.
- Cross-business data sharing requires explicit authorization.
- Offline duplicate submissions must be rejected safely.

## Status
Planning only. No database has been installed or connected yet.

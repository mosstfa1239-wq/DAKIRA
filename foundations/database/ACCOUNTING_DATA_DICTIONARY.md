# DAKIRA - Accounting Data Dictionary

## 1. الهدف
تعريف البنية المركزية للمحاسبة والقيود المالية، مع الحفاظ على دفتر مستقل لكل نشاط تجاري.

## 2. القواعد الأساسية
- كل سجل مالي مرتبط بنشاط تجاري محدد.
- استخدام نظام القيد المزدوج.
- مجموع المدين يساوي مجموع الدائن في كل قيد مرحّل.
- لا يسمح بتعديل أو حذف قيد مرحّل بصمت.
- تصحيح القيود يكون بقيد عكسي موثق ثم قيد صحيح.
- لا تُسجّل الدفعات مرتين عند المزامنة.
- العمليات المالية غير المؤكدة لا تُعامل كدفعات مكتملة.
- لا يُحسب الربح من المبيعات وحدها؛ يجب مراعاة التكلفة والمصاريف والخصومات والمرتجعات.

## 3. الجداول

### accounts
دليل الحسابات:
- id
- business_id
- account_code
- account_name
- account_type
- parent_account_id
- normal_balance
- is_system_account
- is_active
- created_at

أنواع الحسابات:
asset, liability, equity, revenue, expense

### fiscal_periods
الفترات المالية:
- id
- business_id
- name
- start_date
- end_date
- status
- closed_at
- closed_by

### journal_entries
رؤوس القيود المحاسبية:
- id
- business_id
- entry_number
- entry_date
- description
- source_type
- source_id
- status
- created_by
- posted_by
- posted_at
- reversal_of_entry_id
- idempotency_key
- created_at

حالات القيد:
draft, posted, reversed

### journal_lines
تفاصيل القيود:
- id
- journal_entry_id
- account_id
- debit
- credit
- description
- contact_id
- warehouse_id
- created_at

القيود:
- لا يجتمع مبلغ مدين ودائن في السطر نفسه.
- قيمة أحد الطرفين يجب أن تكون أكبر من صفر.
- لا يُرحّل القيد إذا لم يتوازن.
- لا يجوز استخدام حساب تابع لنشاط آخر.

### cashboxes
الصناديق النقدية:
- id
- business_id
- name
- currency
- opening_balance
- account_id
- branch_id
- is_active
- created_at

### expense_categories
تصنيفات المصروفات:
- id
- business_id
- name
- parent_id
- account_id
- is_active

### expenses
المصروفات:
- id
- business_id
- expense_number
- expense_date
- category_id
- amount
- currency
- cashbox_id
- payment_status
- description
- attachment_id
- created_by
- journal_entry_id
- created_at

### accounting_dimensions
أبعاد تحليلية اختيارية:
- id
- business_id
- name
- dimension_type
- is_active

### accounting_dimension_values
قيم الأبعاد التحليلية:
- id
- dimension_id
- name
- code
- is_active

## 4. العلاقة مع الوحدات الأخرى
- المبيعات والمشتريات والمرتجعات تنشئ قيوداً محاسبية وفق قواعد الترحيل.
- تعريف الدفعات وتخصيصها ومراجعها موجود في قاموس العملاء والموردين والديون، ولا يُعاد إنشاء جداول payments هنا.
- كل دفعة مؤكدة تؤثر محاسبياً مرة واحدة فقط.
- المخزون يرتبط بحسابات المخزون وتكلفة البضاعة المباعة.
- المصروفات ترتبط بحساب المصروف والصندوق أو الحساب المستحق.
- كشوف العملاء والموردين تُستخرج من القيود والدفعات والتخصيصات الموثقة، مع منع احتساب الحركة مرتين.

## 5. الفهارس والقيود
- UNIQUE(business_id, account_code)
- UNIQUE(business_id, entry_number)
- UNIQUE(business_id, idempotency_key)
- INDEX(business_id, entry_date)
- INDEX(journal_entry_id, account_id)
- منع حذف الحساب المرتبط بقيود مرحّلة.
- منع ترحيل قيد إلى فترة مالية مغلقة.
- فرض توازن المدين والدائن داخل معاملة قاعدة بيانات ذرية.

## 6. ملاحظات تنفيذية
- المبالغ المالية تُخزّن بنوع عشري دقيق، وليس Float.
- تُحدد دقة العملة بحسب العملة المستخدمة.
- يجب تسجيل منشئ القيد ووقت الترحيل.
- تُنفّذ عملية الترحيل وتحديث الأرصدة ضمن معاملة واحدة.
- الأرصدة المعروضة يمكن أن تكون محسوبة من القيود أو مخزنة مؤقتاً مع آلية تحقق وإعادة بناء.
- لا تُعتبر هذه الوثيقة بديلاً عن اختبارات المحاسبة قبل الإطلاق.


## 7. Contact Running Accounts and Financial Posting

Authoritative design clarification:

- The contact's running-account balance is derived from posted accounting effects and must reconcile with the contact account statement.
- A confirmed payment creates its accounting effect once, whether it is allocated to an invoice or remains unallocated in the running account.
- A payment allocation is not a second payment and must not create a duplicate journal entry.
- Sales invoices using running_account mode post their financial effect to the appropriate customer account.
- Subsequent confirmed customer payments reduce the general account balance without requiring invoice-by-invoice allocation.
- Accepted returns, refunds, supplier credits, and approved adjustments create their own traceable accounting effects.
- Operational invoice closure must not be interpreted as financial settlement of the customer's general account.
- Every source operation must be idempotent and linked to its journal entry or documented reason for not creating one.
- Account statements and general-ledger balances must reconcile without counting the same source transaction twice.

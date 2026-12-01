# DAKIRA - Design Review Register
# سجل مراجعة التصميم المعماري

## 1. حالة المراجعة
- المرحلة: مراجعة التصميم قبل بناء قاعدة البيانات.
- الحالة: قيد المراجعة.
- عدد وثائق قاعدة البيانات الحالية: 8.
- لم يتم إنشاء قاعدة بيانات فعلية.
- لم يتم تثبيت مكتبات المشروع.

## 2. القرارات المعمارية المعتمدة
- PostgreSQL قاعدة البيانات المركزية.
- UUID للمعرفات الأساسية.
- فصل بيانات كل نشاط تجاري.
- المستخدم يمكن أن ينتمي إلى عدة أنشطة.
- كل نشاط يمتلك دفتره المحاسبي المستقل.
- القيود المحاسبية بنظام القيد المزدوج.
- استخدام NUMERIC للمبالغ والكميات بدلاً من Float.
- العمليات المالية والمخزنية ترحل ضمن معاملات ذرية.
- منع الحذف والتعديل الصامت للسجلات المرحلة.
- المزامنة تمنع تكرار العمليات.
- المشاركة بين الأنشطة تحتاج موافقة وصلاحيات صريحة.

## 3. التعارضات المطلوب حسمها

### DR-001: توحيد نظام القيود المالية
المشكلة:
DATABASE_PLAN يذكر financial_transactions وtransaction_entries،
بينما ACCOUNTING_DATA_DICTIONARY يعتمد journal_entries وjournal_lines.

المطلوب:
اعتماد journal_entries وjournal_lines كمصدر مركزي للقيود.
عدم إنشاء نظام قيود موازٍ يسجل الأثر المالي نفسه.

الحالة: مفتوح.

### DR-002: توحيد تعريف الدفعات
المشكلة:
تعريف payments وpayment_allocations يتكرر في أكثر من وثيقة.

المطلوب:
تعريف مركزي واحد لكل جدول.
تستخدم بقية الوحدات مراجع إلى التعريف المركزي دون إعادة تعريف الحقول.

الحالة: مفتوح.

### DR-003: سلامة المراجع إلى المستندات
المشكلة:
استخدام document_type وdocument_id لا يضمن وحده وجود المستند
ولا يضمن انتماءه إلى النشاط التجاري نفسه.

المطلوب:
تصميم آلية مراجع آمنة للدفعات والتخصيصات والأقساط
وحركات المخزون والقيود المرتبطة بالمستندات.

الحالة: مفتوح.

### DR-004: عزل بيانات الأنشطة
المشكلة:
بعض العلاقات تعتمد على فحص التطبيق فقط.

المطلوب:
فرض تطابق business_id بين السجلات المرتبطة
باستخدام مفاتيح أجنبية مركبة أو قيود مناسبة،
مع صلاحيات وصول على مستوى قاعدة البيانات عند اعتمادها.

الحالة: مفتوح.

### DR-005: توازن القيود المحاسبية
المطلوب:
ضمان تساوي مجموع المدين والدائن عند ترحيل القيد،
ومنع ترحيل القيد غير المتوازن حتى عند تجاوز واجهة التطبيق.

الحالة: مفتوح.

### DR-006: دورة الدفعات والتخصيصات
المطلوب:
توثيق تأكيد الدفعة، إنشاء قيدها مرة واحدة،
التخصيص الجزئي، إلغاء التخصيص وإعادة توزيعه،
والعكس المالي دون محو التاريخ.

الحالة: مفتوح.

### DR-007: دورة المخزون والتحويلات
المطلوب:
تحديد دورة المستودع الانتقالي،
والإرسال والاستلام والفروقات والإلغاء،
وسياسة المخزون السالب والحجز والتحرير.

الحالة: مفتوح.

### DR-008: تحويل وحدات المنتجات
المطلوب:
حفظ عامل التحويل والوحدة الأصلية والكمية الأساسية
المستخدمة وقت الحركة أو الفاتورة،
حتى لا تتغير النتائج التاريخية عند تعديل التحويل لاحقاً.

الحالة: مفتوح.

### DR-009: المرتجعات
المطلوب:
تعريف حقول وعلاقات مرتجعات المبيعات والمشتريات،
وربط كل بند مرتجع ببند الفاتورة الأصلية،
ومنع تجاوز الكمية المسموح إرجاعها.

الحالة: مفتوح.

### DR-010: حجوزات المخزون
المشكلة:
وظيفة inventory_reservations موثقة وصفياً دون قاموس حقول كامل.

المطلوب:
تحديد الحقول والحالات والعلاقات وتوقيت الحجز والتحرير
والتحويل إلى حركة بيع فعلية.

الحالة: مفتوح.

### DR-011: ملكية النشاط والصلاحيات
المطلوب:
تحديد قواعد نقل الملكية،
ومنع إزالة آخر مالك نشط،
وضمان أن الأدوار المخصصة تتبع النشاط نفسه.

الحالة: مفتوح.

### DR-012: ترقيم المستندات والعمل دون إنترنت
المطلوب:
تحديد طريقة إصدار أرقام فريدة عند تعدد الأجهزة،
ومنع تكرار الأرقام والعمليات عند المزامنة.

الحالة: مفتوح.

## 4. نقاط إضافية تحتاج استكمالاً
- تعريف كامل لحقول حجوزات المخزون.
- تعريف كامل لحقول المرتجعات وبنودها.
- تعريف دورة المستودع الانتقالي.
- تحديد قواعد الضرائب والخصومات والتكاليف الإضافية.
- تحديد قواعد تكلفة المخزون وتكلفة البضاعة المباعة.
- تحديد قواعد العملات والتحويلات المالية.
- تحديد استراتيجية الأرصدة المخزنة مؤقتاً وإعادة بنائها.
- تحديد سياسة الأرقام التسلسلية للفواتير على الأجهزة غير المتصلة.
- تحديد قيود منع التكرار لكل عملية مالية ومخزنية.

## 5. ترتيب العمل
1. مراجعة الهوية والصلاحيات والعزل.
2. مراجعة المنتجات والوحدات والمخزون.
3. مراجعة الفواتير والمبيعات والمشتريات والمرتجعات.
4. مراجعة العملاء والديون والدفعات.
5. توحيد العلاقات والمراجع بين جميع الوحدات.
6. إعداد مخطط قاعدة البيانات النهائي.
7. إعداد اختبارات سلامة البيانات والمحاسبة والمخزون.
8. اعتماد التصميم قبل تثبيت المكتبات والبدء بالتنفيذ.

## 6. قاعدة اعتماد التصميم
لا تعتبر أي نقطة مكتملة قبل:
- توثيق القرار.
- تحديد الجداول والحقول والعلاقات المتأثرة.
- التأكد من عدم تعارضه مع بقية الوحدات.
- تحديد طريقة اختباره.

لا يبدأ بناء قاعدة البيانات التنفيذية قبل إغلاق التعارضات الحرجة.

## 7. مراجعة الهوية والملكية والصلاحيات

### DR-013: استقلال حساب المستخدم عن النشاط التجاري
المشكلة:
يجب ألا يعتمد وجود النشاط التجاري أو سجلاته على حساب مستخدم واحد.

القرار التصميمي:
- المستخدم كيان مستقل عن النشاط التجاري.
- يمكن للمستخدم امتلاك أو الانضمام إلى عدة أنشطة.
- النشاط يحتفظ بسجلاته عند تعليق حساب المالك أو تغيير الملكية.
- لا يمنح إنشاء النشاط صاحبه صلاحيات خارج حدود ذلك النشاط.

الجداول المتأثرة:
users, businesses, business_memberships.

الحالة: مفتوح.

### DR-014: إنشاء النشاط والمالك الأول
المشكلة:
قد يُنشأ النشاط دون عضوية مالك صالحة إذا نُفذت عمليات الإنشاء بشكل منفصل.

القرار التصميمي:
- إنشاء النشاط والعضوية الأولى ومنح دور owner عملية ذرية واحدة.
- إما نجاح جميع الخطوات أو التراجع عنها جميعاً.
- لا يصبح النشاط قابلاً للاستخدام قبل وجود مالك نشط.
- يسجل منشئ النشاط والمالك الأول بوضوح.

الجداول المتأثرة:
businesses, business_memberships, roles, membership_roles.

الحالة: مفتوح.

### DR-015: نقل الملكية وحماية آخر مالك
المشكلة:
لا توجد آلية موثقة تمنع إزالة آخر مالك نشط أو حدوث تعارض بين عمليات نقل الملكية وتعديل العضويات المتزامنة.

القرار التصميمي:
- يجب وجود مالك نشط واحد على الأقل لكل نشاط.
- لا يجوز تعطيل آخر مالك أو سحب دوره قبل تعيين مالك بديل.
- نقل الملكية يتم ضمن معاملة ذرية وموثقة.
- يجب حماية العملية من التزامن باستخدام آلية قفل أو تحقق مناسب داخل قاعدة البيانات.
- يسجل كل تغيير ملكية مع المنفذ والتوقيت والسبب والمالك السابق والجديد.

الجداول المتأثرة:
business_memberships, membership_roles, roles.
ويحتاج سجل تدقيق مخصص أو عام.

الحالة: مفتوح.

### DR-016: نطاق الأدوار المخصصة وأدوار النظام
المشكلة:
العلاقة الحالية بين membership_roles وroles لا تضمن وحدها أن الدور المخصص يتبع النشاط نفسه.

القرار التصميمي:
- كل دور مخصص يتبع نشاطاً واحداً فقط.
- أدوار النظام تكون عامة ولا تتبع نشاطاً بعينه.
- لا يجوز ربط عضوية بدور مخصص لنشاط مختلف.
- تفرض مطابقة نطاق النشاط بقيود قاعدة البيانات المناسبة.
- لا يستطيع مستخدم عادي تعديل تعريف أدوار النظام.

الجداول المتأثرة:
roles, business_memberships, membership_roles.

الحالة: مفتوح.

### DR-017: حدود منح الصلاحيات
المشكلة:
يجب منع عضو النشاط من منح صلاحيات تتجاوز صلاحياته أو صلاحيات دوره المخول.

القرار التصميمي:
- منح الأدوار وتعديلها يحتاج صلاحية صريحة.
- لا يمكن منح صلاحية لا يملك المنفذ حق إدارتها.
- حماية دور owner من التعديل أو الإزالة بوسائل الإدارة العادية.
- تخضع تغييرات الأدوار والصلاحيات لسجل التدقيق.
- لا تمنح صلاحيات مدير النظام لمجرد امتلاك نشاط تجاري.

الجداول المتأثرة:
roles, permissions, role_permissions, membership_roles, business_memberships.

الحالة: مفتوح.

### DR-018: تعليق العضوية وإلغاء الوصول
المشكلة:
قد تبقى جلسة أو صلاحية قديمة صالحة بعد تعليق العضوية أو إلغائها.

القرار التصميمي:
- العضوية غير النشطة لا تمنح أي وصول إلى بيانات النشاط.
- يجب التحقق من حالة العضوية عند كل طلب محمي.
- إلغاء العضوية يبطل صلاحيات الوصول المستقبلية فوراً.
- يجب التعامل مع الجلسات والرموز المخزنة مؤقتاً لمنع استمرار الوصول بعد الإلغاء.

الجداول المتأثرة:
business_memberships, user_sessions.
وقد تتأثر آلية المصادقة والتفويض.

الحالة: مفتوح.

### DR-019: حماية معرّفات المستخدم
المشكلة:
يجب منع ربط رقم هاتف أو بريد مطبّع بأكثر من حساب، مع السماح للمستخدم بأكثر من معرّف.

القرار التصميمي:
- يفرض التفرد على نوع المعرّف وقيمته بعد التطبيع.
- لا يعتبر المعرّف وسيلة اتصال موثقة قبل اكتمال التحقق.
- يحدد تصميم لاحق قواعد تغيير المعرّف الأساسي والتحقق منه.
- يجب منع وجود أكثر من معرّف أساسي من النوع نفسه للمستخدم إذا اعتمدت هذه القاعدة.

الجداول المتأثرة:
users, user_identifiers.

الحالة: مفتوح.

### DR-020: فرض عزل الأنشطة عند الوصول إلى البيانات
المشكلة:
التحقق داخل التطبيق وحده لا يكفي لمنع الوصول العرضي أو غير المصرح به إلى بيانات نشاط آخر.

القرار التصميمي:
- لا يعتمد الخادم على business_id المرسل من العميل دون تحقق.
- تتحقق صلاحية العضوية والنشاط قبل تنفيذ العمليات.
- تستخدم مفاتيح أجنبية مركبة وقيوداً مناسبة لضمان تطابق النشاط بين السجلات المرتبطة.
- تدرس سياسات PostgreSQL Row Level Security كطبقة حماية إضافية.
- لا تعتبر صلاحية النظام العامة إذناً تلقائياً لقراءة البيانات المالية الخاصة.

الجداول المتأثرة:
businesses, business_memberships, roles, membership_roles.
وجميع الجداول التابعة للأنشطة عند إعداد المخطط النهائي.

الحالة: مفتوح.

## 8. شروط إغلاق مراجعة الهوية

لا تغلق DR-013 إلى DR-020 قبل:
- تحديد الحقول والمفاتيح الأساسية والمركبة المطلوبة.
- تحديد العلاقات والقيود والفهارس المتأثرة.
- تحديد آلية ذرية لإنشاء النشاط ونقل الملكية.
- تحديد آلية منع إزالة آخر مالك حتى مع العمليات المتزامنة.
- تحديد اختبارات عزل الأنشطة ومنح الصلاحيات وإبطال الوصول.
- مراجعة توافق التصميم مع بقية وثائق قاعدة البيانات.

الحالة العامة: مراجعة الهوية مستمرة، ولم يعتمد المخطط التنفيذي بعد.

## DR-021: Product Unit Conversion Integrity
Status: DESIGN APPROVED - implementation pending

Problems:
- The conversion factor direction is not explicitly defined.
- Historical transactions must not change when product conversions are edited.

Required decisions:
- Define conversion_factor as the number of base units represented by one from_unit.
- Preserve entered quantity, entered unit, base quantity, and conversion factor snapshot.
- Validate that conversion factors are greater than zero.
- Prevent ambiguous or duplicate conversion definitions.
- Preserve historical conversion data permanently.

Required tests:
- Convert cartons, boxes, and fractional quantities correctly.
- Verify historical transactions remain unchanged after conversion updates.


### Approved Design Decision

1. conversion_factor represents the number of product base units
   contained in one from_unit.
2. to_unit must be the product's base unit.
3. Transaction records preserve entered_quantity, entered_unit_id,
   base_quantity, and conversion_factor_snapshot.
4. Conversion factors must be greater than zero.
5. Duplicate conversion definitions for the same product and unit pair
   are not allowed.
6. A conversion definition used by historical transactions must not
   be overwritten. Retire it and create a new definition instead.
7. Changing a product's base unit after stock movements exist requires
   a separately designed and audited conversion operation.
8. Historical invoices and inventory movements must remain unchanged
   after conversion definitions are updated.
9. Quantities and conversion calculations use NUMERIC, never FLOAT.

Implementation remains pending. Required tests must pass before
this review item can be marked fully closed.

## DR-022: Inventory Reservation Lifecycle
Status: DESIGN PARTIALLY APPROVED - implementation pending

Problems:
- Inventory reservations are described without a physical table definition.

Required decisions:
- Define reservation records and reservation items.
- Link reservations to the business, warehouse, order, and responsible user.
- Store product, unit, requested quantity, base quantity, fulfilled quantity, and released quantity.
- Define statuses: active, partially_fulfilled, fulfilled, released, cancelled.
- Do not define reservation expiration timestamps or an expired status.
- Prevent reservations from exceeding available stock.
- Reservation creation and release affect reserved and available quantities only.
- Fulfillment creates a physical stock-out movement only through an approved source document and actual dispatch or authorized issue.
- Explicit release restores available quantity without creating a physical stock movement.

Required tests:
- Reserve available stock.
- Reject reservations exceeding available stock.
- Partially fulfill and release remaining quantities.
- Prevent duplicate fulfillment and release.


### Approved Design Decision

1. Reservations do not expire automatically.
2. A reservation remains active until an authorized user explicitly
   fulfills or cancels/releases its quantity.
3. No automatic expiration or time-based stock release is permitted.
4. Partial fulfillment is supported; the unfulfilled remainder stays reserved.
5. Full fulfillment changes the reservation status to fulfilled.
6. Every fulfillment, cancellation, or release must record the actor,
   timestamp, quantity, and reason where applicable.
7. Repeated requests must not fulfill or release the same quantity twice.
8. Old active reservations may trigger reminders to authorized business
   users, but reminders must never release stock automatically.


9. Support two reservation types:
   - order_linked: linked to a registered order.
   - manual: created by an authorized user without requiring an order.
10. order_id must be nullable for manual reservations and required
    for order_linked reservations.
11. Manual reservations may identify a beneficiary customer/contact.
    A reason must be recorded when no beneficiary is specified.
12. Both reservation types follow the same stock availability,
    fulfillment, release, audit, and concurrency rules.

Implementation and concurrency tests remain pending.


13. The central database is the final authority for confirming reservations.
14. Reservation creation, fulfillment, and release must use atomic
    database transactions.
15. Lock affected inventory balance rows during reservation decisions,
    using SELECT ... FOR UPDATE or an equivalent safe mechanism.
16. Recheck available stock inside the transaction after acquiring locks.
17. For multi-product reservations, lock balance rows in a deterministic
    order to reduce deadlock risk.
18. Enforce operation_id uniqueness within the business so retries
    cannot create duplicate reservations or movements.
19. Offline reservation requests remain pending_sync and are not confirmed
    reservations until accepted by the central database.
20. A rejected offline request must not reduce confirmed central availability.
21. Concurrent reservation tests must prove that total confirmed
    reservations never exceed available stock.


22. Each reservation item identifies its own warehouse through warehouse_id.
23. A single reservation may contain items allocated across multiple
    warehouses within the same business.
24. The reservation header must not require one warehouse for the entire
    reservation.
25. The same product may appear in multiple reservation items when it is
    allocated from different warehouses. Availability and concurrency
    checks must be performed independently for each product/warehouse pair.


26. Reservation lifecycle is tracked through an append-only event history.
27. Create two physical tables:
    - inventory_reservation_events
    - inventory_reservation_event_items
28. Every reservation action creates a distinct event, including reservation
    creation, fulfillment, release, and cancellation.
29. Each event records its reservation, business, responsible user,
    event type, timestamp, operation_id, and reason where applicable.
30. Event items record the affected reservation item, warehouse, product,
    and quantity in the product's base unit.
31. Event records are immutable. Corrections must use compensating events,
    never silent edits or deletion.
32. Reservation item quantities must satisfy:
    remaining_quantity = requested_base_quantity
                         - fulfilled_base_quantity
                         - released_base_quantity
    All quantities must be non-negative, and fulfilled plus released
    quantities must never exceed the requested quantity.
33. Reservation statuses are:
    - active: no quantity fulfilled and outstanding quantity remains.
    - partially_fulfilled: some quantity fulfilled and outstanding
      quantity remains.
    - fulfilled: all requested quantity has been fulfilled.
    - released: no outstanding quantity remains because the remaining
      quantity was explicitly released; prior fulfillment is permitted.
    - cancelled: the reservation was cancelled before any fulfillment.
34. Partial releases are supported. The reservation remains active or
    partially_fulfilled while any quantity remains reserved.
35. Reservation status and item totals must be updated consistently
    with their event records inside the same atomic transaction.
36. Reservation creation does not reduce physical on-hand stock.
    It increases reserved quantity and reduces available quantity only.
37. Fulfillment must atomically reduce reserved quantity, create the
    corresponding physical stock-out movement, and link that movement
    to the fulfillment event and actual source document.
38. The same fulfillment quantity must never be deducted twice.
    Reservation fulfillment and stock movement creation must be one
    atomic operation.
39. Release decreases reserved quantity and restores available quantity
    without creating a physical stock movement.
40. Automatic expiration and expiration timestamps are not part of
    the reservation lifecycle.


41. Reservation fulfillment must reference an approved source document.
42. A reservation for a customer is fulfilled through an approved sales invoice.
43. An internal-purpose reservation is fulfilled through a separately
    approved inventory issue document.
44. No reservation may create a physical stock-out merely because a user
    presses a fulfillment action; the required source document must exist
    and be approved.
45. The fulfillment event, source document, and physical inventory movement
    must be linked and committed atomically.
46. The system must prevent the same source-document quantity from being
    fulfilled or deducted more than once.


47. Sales invoices retain a default warehouse at the sales header level.
48. Each sale_items row must also identify its actual warehouse through
    a required warehouse_id field.
49. The sales header warehouse is the default for its lines, but individual
    sale items may use other authorized warehouses within the same business.
50. Physical dispatch deducts stock from each sale item's assigned warehouse.
    Posting a sales invoice alone does not deduct stock. An immediate sale
    and dispatch may be committed atomically with exactly one stock movement.
51. Reservation fulfillment must link to specific sale_items rows and
    the actual dispatch event for those items. Invoice posting alone does
    not fulfill a reservation. Fulfilled quantities must not exceed the
    eligible line quantity actually dispatched or deduct the same
    quantity more than once.
52. Internal-purpose reservation fulfillment uses dedicated documents:
    - inventory_issues
    - inventory_issue_items
53. Inventory issue documents follow a controlled draft, approval, and
    execution lifecycle. Approval authorizes the issue but does not change
    physical stock. Execution and posting must occur when the goods are
    actually issued from the warehouse, creating the stock-out movements
    exactly once. Posting an issue document before physical execution
    must not deduct stock.
54. Inventory issue items identify their own warehouse and product.
55. Fulfillment events must reference the exact approved source document
    and source document item, whether a sale item or inventory issue item.
56. Sales warehouse allocation and inventory issue document definitions
    must be reflected in their respective data dictionaries before
    implementation.


57. Purchase requests are non-binding until the supplying business
    reviews and accepts them.
58. Creating, sending, or receiving a purchase request must not reserve
    or reduce inventory.
59. The supplying business reviews requested products and quantities
    and may accept, reject, or propose changes.
60. Proposed changes require the requesting business's explicit
    acceptance before the agreed quantities become final.
61. Inventory reservation is a separate authorized action after
    acceptance and confirmation of available quantities.
62. Accepting a purchase request alone does not automatically create
    an inventory reservation.
63. The purchase request lifecycle and inventory reservation lifecycle
    must remain separate, with explicit links between them.
64. Order-linked reservations must reference an eligible accepted
    purchase request and its relevant items.
65. Rejected, pending, or unaccepted purchase requests cannot be used
    as confirmed inventory reservation sources.


66. The requesting business may cancel an accepted purchase request
    before the goods have been delivered.
67. Cancellation must record the requesting actor, timestamp, and
    mandatory reason, and notify the supplying business.
68. Cancellation must preserve the request, its previous decisions,
    and its complete audit history.
69. If some quantities have already been delivered, cancellation applies
    only to the remaining undelivered quantities.
70. Any remaining reservation quantities must be explicitly released
    through recorded reservation events as part of the authorized
    cancellation workflow, without creating physical stock movements.


71. Before dispatch, the requesting business may cancel an accepted
    purchase request unilaterally, with a recorded reason and supplier
    notification.
72. After dispatch but before delivery, cancellation requires the
    supplying business's explicit approval.
73. For partially delivered requests, delivered quantities remain
    recorded and cannot be erased by cancellation.
74. Cancellation after partial delivery applies only to the remaining
    undelivered quantities and follows the applicable dispatch approval
    rules.
75. Cancellation alone must never restore dispatched goods to inventory.
    Physically returned goods require a separately recorded return or
    receipt process and corresponding verified inventory movements.


76. The supplying business may propose an alternative product when
    the originally requested product is unavailable.
77. Product substitution must never occur automatically.
78. The requesting business must explicitly approve each proposed
    substitute before it becomes an agreed order item.
79. The original requested product must remain preserved in the
    order history, even after a substitute is accepted.
80. Each substitution proposal must record the proposed product,
    unit, quantity, price, proposing actor, timestamp, and reason.
81. Rejected and superseded substitution proposals must remain
    in the audit history.
82. Original and substitute quantities, units, and prices must be
    validated independently; no equivalence may be assumed.
83. Accepted substitutions update the agreed fulfillment requirements
    only after the requesting business's explicit approval.

## DR-023: Inventory Balance Integrity
Status: DESIGN APPROVED - implementation pending

Problems:
- quantity_on_hand, quantity_reserved, and quantity_available may become inconsistent.

Approved decisions:

1. Balance values and authoritative records:
   - quantity_on_hand is a stored balance projection maintained transactionally with physical inventory movements.
   - The immutable physical inventory movement history is the authoritative source for reconstructing quantity_on_hand.
   - quantity_reserved is a stored balance projection maintained transactionally with reservation creation, fulfillment, release, and cancellation events.
   - Reservation records and their append-only event history are the authoritative sources for reconstructing outstanding reserved quantities.
   - inventory_balances is a verified, rebuildable projection, not the independent source of truth.

2. Available quantity:
- quantity_available = quantity_sellable - quantity_reserved; total quantity_on_hand also includes quarantined and damaged physical stock.
   - quantity_available is derived and is never independently editable.
   - Its implementation may use a database-generated value or an equivalent safe database calculation, to be finalized during physical schema design.
   - quantity_reserved must never exceed quantity_sellable. If quantity_sellable is zero, quantity_reserved must be zero.
   - All quantities use exact NUMERIC values, not floating-point types.

3. Atomic updates and concurrency:
   - Physical movement posting and its quantity_on_hand projection update must occur in the same database transaction.
   - Reservation events and their quantity_reserved projection update must occur in the same database transaction.
   - Lock all affected balance records, or use an equivalent concurrency-safe database mechanism, before validating and applying changes.
   - When multiple products or warehouses are affected, acquire locks in a stable deterministic order to reduce deadlocks.
   - Recheck stock constraints inside the transaction after acquiring the required locks.
   - A failed transaction must leave both authoritative records and balance projections unchanged.
   - Duplicate operation IDs must not apply a movement or reservation effect more than once.

4. Negative stock policy:
   - Negative physical stock is forbidden by default.
   - A business may explicitly enable negative stock through a documented business-level setting.
   - Enabling or changing this setting requires a specifically authorized user and an audited record.
   - Every operation that results in negative stock must be subject to the applicable permission and audit requirements.
   - The policy must not silently bypass transaction, concurrency, or duplicate-prevention controls.
   - Negative-stock operations must not reduce quantity_sellable below quantity_reserved. A movement that would violate quantity_reserved <= quantity_sellable must be rejected unless the affected reservation quantity is first explicitly released through an authorized, audited event.

5. Reconciliation and reconstruction:
   - Reconciliation must compare quantity_on_hand with the net effect of authoritative physical inventory movements.
   - Reconciliation must compare quantity_reserved with outstanding quantities derived from reservation records and their event history.
- quantity_available = quantity_sellable - quantity_reserved; total quantity_on_hand also includes quarantined and damaged physical stock.
   - A mismatch must be reported and investigated; projections must not be silently overwritten.
   - Controlled reconstruction may rebuild projections from authoritative records while preserving all original movement and reservation history.
   - Any corrective adjustment must be an explicit authorized and audited operation with its reason, actor, and timestamp.
   - Reconstruction must use a concurrency-safe procedure so that movements or reservation events occurring during reconstruction are not lost or counted twice.

Required tests:
- Verify quantity_on_hand against physical inventory movements.
- Verify quantity_reserved against outstanding reservation quantities and reservation events.
- quantity_available = quantity_sellable - quantity_reserved; total quantity_on_hand also includes quarantined and damaged physical stock.
- Verify available quantity after reservation, partial fulfillment, partial release, and cancellation.
- Verify quantity_reserved <= quantity_sellable, including zero and negative on-hand balances.
- Verify that negative stock is rejected by default.
- Verify that explicitly authorized negative-stock policy works and is audited.
- Run simultaneous sales, dispatches, and reservations against the same stock; verify that no unauthorized overselling occurs.
- Verify atomic rollback when any part of a movement or reservation transaction fails.
- Verify duplicate operation IDs cannot change balances twice.
- Rebuild balances and compare the reconstructed projections with the stored projections.
- Verify that reconciliation detects mismatches without silently modifying authoritative history.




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

### Physical Quantity and Inventory Conditions — approved clarification

- quantity_on_hand represents all physical goods present in the warehouse,
  regardless of whether they are sellable.
- Physical stock is classified into mutually exclusive conditions:
  sellable, quarantined, and damaged.
- quantity_sellable + quantity_quarantined + quantity_damaged
  = max(quantity_on_hand, 0).
- quantity_available = quantity_sellable - quantity_reserved.
- Reservations may only consume sellable stock.
- A condition change between sellable, quarantined, and damaged does not
  change total physical quantity_on_hand.
- Physical disposal or confirmed loss reduces quantity_on_hand through
  an authorized physical write_off movement.
- All condition changes are append-only, auditable, concurrency-safe,
  and transactionally consistent with balance projections.
- The earlier formula based on total quantity_on_hand is superseded
  by this condition-aware formula.
## DR-024: Stock Transfer Lifecycle
Status: OPEN
Design decision: APPROVED - physical schema, implementation and tests pending.

### Approved lifecycle states
The transfer header uses these states:

- `draft`: Transfer is being prepared. No stock movement occurs.
- `approved`: Authorized and approved, but no dispatch has occurred.
- `in_progress`: At least one dispatch has occurred and the transfer still has dispatched quantities or planned transfer activity to settle.
- `reconciliation_pending`: No further routine dispatch or receipt is expected, but one or more discrepancies remain unresolved.
- `completed`: All dispatched quantities have been accepted or formally resolved, all undispatched remainder has either been dispatched or explicitly cancelled, transit quantity is zero, and no unresolved discrepancies remain.
- `cancelled`: The entire transfer was cancelled before any dispatch.

### Dispatch and receipt lifecycle
- One transfer supports multiple dispatch events.
- One transfer supports multiple partial receipt events.
- Approval does not change physical stock.
- Each dispatch reduces the source warehouse stock and increases the transfer's in-transit quantity exactly once.
- Each receipt records the actual quantities physically received.
- Only quantities inspected and accepted move from transit into available destination stock.
- A receipt must never exceed the quantity dispatched and still outstanding in transit.
- Each dispatch and receipt event has its own identity, actor, timestamp and idempotency protection.
- Event history is preserved; later events never overwrite earlier dispatch or receipt records.

### Transit and discrepancy handling
- In-transit quantities remain linked to the transfer and product and are not available for sale.
- Shortage, damage, excess and unexplained differences are recorded separately.
- Excess is not automatically added to available destination stock.
- Damaged or unaccepted goods are not available for sale.
- Discrepancies require investigation and an authorized recorded resolution.
- A confirmed lost quantity requires an authorized, audited loss or adjustment movement; it must not be erased from transit history.
- A transfer cannot be completed while any transit quantity or unresolved discrepancy remains.

### Cancellation and returns
- Before any dispatch, an authorized user may cancel the entire transfer with a recorded reason.
- After dispatch begins, only the undispatched remainder may be cancelled through an authorized, audited event.
- Cancelling the remainder does not cancel or erase already dispatched quantities.
- The transfer remains in progress until all dispatched quantities are received or formally resolved.
- A physical return requires a real reverse movement and must not delete or reverse the original dispatch record silently.

### Quantities and unit conversions
- Preserve the originally entered quantity and unit.
- Preserve the base quantity and conversion-factor snapshot for every relevant transfer, dispatch and receipt item.
- Historical quantities must not change when product unit-conversion definitions are later changed.
- Exact numeric quantities must be used; floating-point arithmetic is not permitted.

### Integrity and authorization
- Source and destination warehouses must be different and belong to the same business.
- A transfer may consume only available stock; quantities reserved for other operations cannot be dispatched.
- Stock checks and dispatch posting must be atomic and concurrency-safe.
- Each dispatch and receipt operation must be idempotent.
- Corrections and discrepancy resolutions require authorization, actor, timestamp and reason.
- Header status must agree with the recorded dispatch, receipt, cancellation and discrepancy events.

### Required tests
- Complete transfer with one dispatch and one receipt.
- Multiple dispatches for one transfer.
- Multiple partial receipts for one transfer.
- Partial dispatch followed by cancellation of only the undispatched remainder.
- Verify that dispatched quantities remain in transit after remainder cancellation.
- Receipt quantities cannot exceed outstanding dispatched quantities.
- Shortage, damage, excess and unexplained discrepancy handling.
- Excess and damaged quantities do not become available automatically.
- No completion while transit quantities or unresolved discrepancies remain.
- Cancellation before dispatch.
- Return through an actual reverse physical movement.
- Unit conversion snapshot preservation.
- Reserved stock cannot be dispatched.
- Concurrent dispatch protection, rollback and idempotency.
- Source and destination warehouse ownership validation.
- Full audit history preservation.

Physical table names, exact columns, constraints and indexes remain subject to the detailed physical schema review before implementation.

## DR-025: Stock Count Snapshot Integrity
Status: OPEN

Design decision: APPROVED - two counting modes are supported. Physical schema, implementation and tests pending.

Problems:
- Expected quantities may change while a stock count is in progress.
- Physical movements during counting may cause inaccurate comparisons if they are not accounted for.
- Incoming new goods must not be confused with the existing stock being counted.

Approved counting modes:

1. `concurrent_movements`:
- The warehouse remains operational during counting.
- Preserve the expected quantity snapshot taken when the count begins.
- For each counted product, calculate expected quantity at the actual server-recorded count time.
- Apply all posted physical movements affecting that product and warehouse after the snapshot and up to the count time.
- Expected quantity at count time = snapshot quantity + posted inbound movements - posted outbound movements.
- Use authoritative server/database posting timestamps and movement records, never client-supplied timestamps or quantities.
- Movements after the product's count time do not alter that count result.

2. `warehouse_frozen`:
- Freeze physical stock movements for the entire warehouse being counted, not only selected products.
- Block physical movement posting into or out of that warehouse from the start of the freeze until the count is approved or cancelled and the freeze is safely released.
- This includes sales dispatch, purchase receipt posting, transfer dispatch or receipt, returns that physically affect the warehouse, and stock adjustments.
- Other warehouses belonging to the same business remain operational.
- Documents may be prepared during the freeze, but physical posting into or out of the frozen warehouse must be blocked.
- Newly arriving goods must remain in a clearly identified pending-receipt or staging state and must not be included in the frozen stock count.
- Pending receipts may be posted only after the freeze is released, through the normal authorized receipt process.
- Reservation events remain governed by reservation integrity rules; no physical fulfillment or dispatch may bypass the warehouse freeze.
- The system must prevent conflicting active frozen counts for the same warehouse.

Common rules for both modes:
- The authorized user selects the counting mode when creating the count.
- Preserve the selected mode, selecting user, timestamp, warehouse and original snapshot.
- Preserve expected quantity at snapshot time and the snapshot timestamp.
- Record each item's actual count time, counted quantity, counted unit and conversion-factor snapshot.
- Store quantities in exact NUMERIC values and calculate differences on the server/database.
- Preserve explicit zero-count results.
- A product expected in the snapshot but not counted remains uncounted; it must never be silently treated as zero.
- Unexpectedly discovered products must be recorded as separate count items for review.
- Preserve recounts and earlier results as history; never silently overwrite them.
- Calculate differences against the correct expected quantity for the selected counting mode.
- Require authorized review and approval before creating adjustment movements.
- Approval and adjustment posting must be atomic and idempotent.
- A count cannot be approved twice or create duplicate adjustment movements.
- Preserve actor, timestamps, reason and audit history for approval, cancellation and corrections.
- Cancellation must not create adjustment movements and must safely release any warehouse freeze.
- The warehouse freeze must not be released while an approval transaction or required adjustment posting is incomplete.
- While a warehouse is frozen, ordinary physical movements remain blocked.
- The only permitted physical movement during frozen-count approval is the internal, authorized adjustment generated by that specific count.
- The count adjustment, inventory movement, balance projection update, approval record and freeze release must succeed or fail together in one atomic transaction.
- The internal adjustment path must not be exposed as a general bypass for ordinary inventory operations.
- If approval or adjustment posting fails, no adjustment is posted and the warehouse remains frozen.

Required tests:
- Count without concurrent movements.
- Concurrent counting with inbound movements.
- Concurrent counting with outbound movements.
- Verify each item's expected quantity uses movements only through its count time.
- Verify movements after an item's count time do not change its recorded result.
- Frozen count blocks all physical movement posting into and out of the warehouse.
- Other warehouses remain operational during a frozen count.
- Newly arriving goods remain pending and are excluded from the frozen count.
- Pending receipts can be posted after safe freeze release.
- Prevent conflicting active frozen counts for the same warehouse.
- Verify explicit zero-count and uncounted-product handling.
- Verify unexpected product discovery.
- Verify unit conversion snapshots and exact difference calculations.
- Verify approval permissions and duplicate approval protection.
- Verify adjustment posting is atomic and idempotent.
- Frozen-count approval can post its own authorized adjustment without opening ordinary movement access.
- Verify adjustment, balance update, approval and freeze release are atomic.
- Failed frozen-count approval leaves no adjustment and keeps the warehouse frozen.
- Verify ordinary movement attempts remain blocked during frozen-count approval.
- Verify cancellation releases the freeze without creating adjustments.
- Verify full audit history preservation.

Physical table names, exact columns, constraints and indexes remain subject to detailed physical schema review before implementation.

## DR-026: Inventory Operation Idempotency
Status: OPEN

Design decision: APPROVED - operation identity, duplicate handling and conflict preservation are defined. Physical schema, implementation and tests pending.

### 1. Operation Identity
- Every logical state-changing business operation must receive a stable UUID operation_id when first created.
- The client/device generates the operation_id once. Retries and synchronization attempts must reuse the same identifier.
- A retry must never generate a new operation_id for the same logical operation.
- operation_id is globally unique within its business, across operation types and devices.
- The same operation_id must never be reused for a different logical operation.
- Posted inventory, financial, payment, document and other state-changing operations require an operation_id. Read-only requests do not.

### 2. Idempotency Record
- Each operation record must identify its business, operation_id, operation type, authenticated actor, registered source device when applicable, request fingerprint, processing status, timestamps and final result reference.
- The request fingerprint must be calculated by the server from a canonical representation of the validated operation payload.
- The original operation result must remain retrievable for safe retries.
- Operation identity and its final business effect must be recorded atomically.

### 3. Duplicate Submission Rules
- Same business + same operation_id + same canonical payload: return the original recorded result without executing the business effect again.
- Same business + same operation_id + different payload: reject the new submission as an idempotency conflict; do not modify or repeat the original operation.
- Preserve every such conflict as an append-only review record containing the identifier, conflicting request fingerprint, source information, time and reason.
- A duplicate request must never create a second inventory movement, financial posting, payment allocation or other business side effect.

### 4. Transaction and Concurrency Safety
- The idempotency record, business effect, linked movements or postings, and final operation result must commit in one database transaction.
- A failed transaction must roll back both the operation record and its business effects.
- Concurrent submissions using the same business and operation_id must result in at most one execution. Database uniqueness constraints and transaction-safe handling must enforce this.
- A retry after a transient infrastructure or transaction failure may safely use the same operation_id.
- Terminal business rejections must be preserved with their result and reason. Repeating the same request returns the recorded rejection rather than silently reprocessing it.
- A corrected new logical attempt must receive a new operation_id and retain its relationship to the earlier rejected attempt where applicable.

### 5. Offline Synchronization
- Synchronizing the same operation from multiple devices with the same operation_id must not duplicate its effect.
- Device identity must be associated with an authenticated and registered device; a client-supplied device identifier alone is not proof of identity.
- Different operation_ids do not automatically prove that two operations are semantically different.
- Domain-level uniqueness and source-document constraints must additionally prevent duplicate invoices, receipts, transfers or other logically identical documents.
- Inventory and financial conflicts must never be resolved using an automatic last-write-wins rule.
- Conflicting operations must be preserved for authorized review and explicit resolution.

### 6. Scope and Audit
- Idempotency is scoped by business_id + operation_id.
- Reusing an operation_id for another operation type within the same business is a conflict, not a separate operation.
- Original operation records and conflict history must not be silently deleted or overwritten.
- Access to review and resolve conflicts must be permission-controlled and audited.

### Required Tests
- Submit the same operation repeatedly and verify that its business effect occurs exactly once.
- Retry after a successful operation and verify that the original result is returned.
- Submit the same operation_id with a different payload and verify rejection and conflict preservation.
- Submit the same operation_id under a different operation type and verify rejection.
- Submit the same operation concurrently from multiple requests and devices.
- Verify uniqueness across all operation types within one business.
- Verify that separate businesses can use independent operation identifiers.
- Verify that a failed transaction leaves neither a partial business effect nor a completed idempotency record.
- Verify safe retry after transient infrastructure failure.
- Verify that terminal business rejections remain recorded and are returned on retry.
- Synchronize the same offline operation from multiple devices and verify no duplicate effect.
- Verify that different operation_ids cannot bypass domain-level duplicate-document constraints.
- Verify that inventory and financial conflicts are preserved rather than resolved by last-write-wins.
- Verify audit history and permission checks for conflict review and resolution.

Physical table names, exact columns, constraints, indexes and transaction implementation remain subject to detailed physical schema review.
## DR-027: Inventory Costing Policy
Status: OPEN

Design decision: APPROVED - complete costing policy defined. Physical schema, implementation and automated tests pending.

### 1. Costing Method and Scope
- Moving weighted average is the default inventory costing method.
- Costing policy is configured independently for each business.
- Weighted average is calculated independently for each product in each warehouse.
- Reservations do not change physical on-hand quantity or inventory unit cost.
- The architecture must support adding FIFO in the future without rebuilding inventory movements, documents, accounting links or historical audit records.
- Costing method changes require special permission, a recorded reason, actor, timestamp and effective date.
- A method change must not rewrite historical posted costs.
- Method changes require a controlled transition and must not occur while affected posting operations are incomplete.
- Closed financial periods cannot be silently recalculated or modified.

### 2. Moving Weighted Average
For an accepted inbound quantity:

New average cost =
[(old on-hand quantity × old average cost) +
 (accepted inbound quantity × inbound unit cost)]
÷
(old on-hand quantity + accepted inbound quantity).

- Recalculate when physically received goods are inspected and accepted into the warehouse.
- Purchase invoices alone do not change available stock or its weighted average.
- Partial receipts are costed separately at each accepted receipt event.
- Rejected, disputed and unreceived goods do not enter available stock or its weighted average.
- The calculation uses exact decimal arithmetic and the warehouse's existing cost basis.
- The calculation and corresponding stock movement, balance projection and accounting effects must be atomic.

### 3. Cost Precision and Currency
- Quantities and unit costs use exact NUMERIC values; never floating-point types.
- Inventory quantities and unit costs use at least NUMERIC(20,6), subject to final physical schema review.
- Intermediate calculations retain sufficient precision and must not be rounded prematurely.
- Final monetary postings are rounded according to the currency's defined minor-unit precision and documented rounding policy.
- Every business has an explicitly defined base inventory valuation currency.
- Foreign-currency purchase costs are converted using the approved exchange rate applicable at accepted receipt.
- Preserve original amount, original currency, applied exchange rate, rate source, rate date and converted cost.
- Later settlement exchange differences are accounting foreign-exchange gains or losses; they do not automatically rewrite inventory cost.
- Additional landed costs in foreign currencies are converted using their approved recorded exchange rates before allocation.
- Recoverable taxes are excluded from inventory cost; non-recoverable taxes directly attributable to bringing goods to their required location and condition are included.

### 4. Purchase Cost and Landed Costs
- Purchase discounts attributable to goods reduce their acquisition cost.
- Directly attributable freight, loading, customs clearance and similar costs required to bring goods to their location and condition are included in landed cost.
- General administrative expenses and costs not directly attributable to acquiring or preparing inventory are not included in inventory cost.
- Default landed-cost allocation is proportional to each item's net purchase value.
- Support allocation by quantity, weight or volume when appropriate and explicitly selected.
- Preserve allocation method, source expense, allocated amount per item, currency conversion and approving actor.
- Late landed costs must reference the original purchase/receipt and retain both original expense date and recording/approval date.
- Allocate late landed costs between quantities still on hand and quantities already sold, returned, damaged or otherwise disposed of, using the original receipt allocation basis.
- The remaining inventory portion adjusts inventory valuation.
- The sold portion adjusts cost of goods sold through a traceable cost adjustment.
- Other disposed portions adjust the corresponding expense or loss account.
- Late-cost adjustments must not silently rewrite historical invoices or movements.

### 5. Purchase Returns
- A purchase return removes goods at their original recorded receipt cost, including their allocated landed-cost share.
- Preserve the link to the original receipt and cost snapshot.
- Partial purchase returns are supported.
- A return must not use the current weighted average when the original receipt cost is available and identifiable.
- Financial supplier credit and physical return remain distinct but linked events.

### 6. Sales and Cost of Goods Sold
- At sales dispatch posting, cost of goods sold is determined using the moving weighted average of the source warehouse at that posting time.
- If invoice posting and dispatch occur atomically, cost is fixed in that same transaction.
- If dispatch occurs later, cost is fixed at actual dispatch, not at invoice creation.
- Preserve historical unit cost and total cost snapshots per dispatched item.
- Later purchases and average-cost changes must not rewrite previously posted sales costs.
- Inventory movement, cost snapshot, balance update and corresponding accounting posting must be atomic.
- Cancellation after posting requires an auditable reversal or compensating operation; posted history is never silently deleted.

### 7. Sales Returns
- Accepted sale returns use the original cost snapshot of the corresponding sold goods, not the current warehouse average.
- A return must reference the original sale and original dispatched item or quantity allocation.
- Returned goods enter the warehouse that physically receives and accepts them.
- The returned quantity is added at its original sale cost, then the receiving warehouse's weighted average is recalculated.
- Partial returns are supported.
- Goods awaiting inspection, rejected goods and damaged goods are not added to available saleable stock.
- Their physical condition and disposition must be separately recorded.
- A sales return request or approval alone does not create a stock receipt.

### 8. Damage, Stock Counts and Adjustments
- Classifying goods as damaged changes their inventory condition but does not by itself remove physical stock or recognize a write-off.
- Physical disposal, destruction, or confirmed loss uses an authorized write_off movement and recognizes the applicable carrying-cost loss.
- Count shortages are valued at the applicable warehouse carrying cost and recorded as inventory loss.
- Count surpluses require an authorized, documented cost basis and source; the system must not invent a cost.
- Approved count adjustments preserve the count snapshot, counted quantity, difference, cost basis, actor, time and reason.
- Corrections to posted cost or quantity use compensating or adjustment entries; original movements remain immutable.
- Cost adjustments and physical movements must be atomic where they represent one business event.

### 9. Warehouse Transfers and Transit
- Transfer dispatch removes goods from the source warehouse at its moving weighted average at dispatch time.
- The dispatched carrying value moves to a separately identifiable inventory-in-transit balance.
- Transfer receipt moves the same carrying value from transit to the destination warehouse.
- The destination warehouse recalculates its own weighted average after accepted receipt.
- Internal transfers do not create revenue, profit or loss.
- Preserve source cost snapshots even if the source warehouse's average changes later.
- Partial dispatches and partial receipts retain their individual quantities and cost snapshots.
- Goods not yet received remain valued in transit and unavailable for sale.
- Confirmed loss or damage in transit is recognized at the original carrying cost of the affected quantity, with an audited loss entry.
- Excess or unaccepted goods do not automatically enter available inventory.

### 10. Negative Inventory
- Negative stock remains disabled by default and requires explicit authorized and audited business-level enablement.
- If a negative issue is permitted and a reliable previous warehouse average exists, use that last reliable average provisionally.
- If no reliable previous cost exists, an authorized user must provide and approve a provisional cost before posting.
- A later receipt must not silently rewrite the historical sale cost.
- Any resulting valuation difference must be handled through an auditable cost adjustment affecting inventory and/or cost of goods sold as appropriate.
- Negative stock must never bypass reservation integrity or physical movement safeguards.

### 10.1 Negative-Stock Receipt Clearing Rule

Negative-stock receipt clearing rule - APPROVED

- When an accepted inbound receipt arrives while the product has negative on-hand quantity, the receipt first covers the existing negative quantity.
- The portion that covers the negative balance is valued at the actual accepted receipt cost for comparison with the provisional cost previously assigned to the negative issue.
- The difference between actual receipt cost and the provisional cost is recorded through an auditable cost adjustment affecting cost of goods sold and/or the appropriate inventory valuation account.
- Historical posted sale costs and original movement records must never be silently rewritten.
- Only the receipt quantity remaining after the negative balance has been fully cleared enters positive on-hand inventory.
- The remaining positive quantity enters at the actual accepted receipt cost and establishes or contributes to the warehouse moving weighted average.
- If the receipt does not fully clear the negative balance, the remaining balance stays negative under the authorized negative-stock policy; no positive weighted average is calculated from a negative or zero resulting quantity.
- The clearing, cost adjustment, stock movement, balance projection and accounting entries must be atomic and idempotent.
- Preserve the original provisional cost, actual receipt cost, cleared quantity, valuation difference, references, actor, timestamps and reason.

Example:
If on-hand quantity is -5 at a provisional unit cost of 10, and 8 units are accepted at an actual unit cost of 12:
- The first 5 units clear the negative quantity.
- A cost difference of 10 is recorded as an auditable adjustment (5 × (12 - 10)).
- The remaining 3 units enter positive inventory at unit cost 12.
- The resulting positive warehouse quantity is 3, with a weighted average of 12.

### 11. Backdated Operations and Financial Periods
- Preserve physical/business effective time separately from server recording time and approval/posting time.
- Backdated documents must not silently recalculate or rewrite already posted historical costs.
- A late-recorded purchase or receipt that affects a previously posted period requires an authorized, auditable cost adjustment.
- The adjustment must identify the original event, late information, affected quantities and financial impact.
- Closed periods may only be reopened through an authorized, audited procedure.
- Reports must distinguish original posting dates from later adjustment dates.

### 12. Audit, Integrity and Future FIFO
- Preserve immutable historical unit cost and cost snapshots for every cost-bearing movement and document item.
- Preserve the costing method, warehouse, product, currency, exchange rate and calculation basis applicable to each posted cost.
- Cost calculations, inventory movement, balance projection and journal posting must be transactionally consistent.
- Use concurrency-safe locking or an equivalent mechanism when multiple operations affect the same product and warehouse cost balance.
- Recheck quantities and cost basis inside the posting transaction.
- Repeated submissions must be idempotent and must not duplicate cost or stock effects.
- Cost history and accounting history must be reconcilable.
- Any correction must preserve the original record and its audit trail.
- Future FIFO support must preserve receipt cost layers and historical source references without requiring destructive migration or rewriting past movements.

### Required Tests
- Receive the same product at different costs in the same warehouse and verify moving weighted average.
- Verify independent weighted averages for the same product in different warehouses.
- Verify partial receipts and acceptance timing.
- Verify reservations do not alter on-hand valuation.
- Verify purchase discounts and recoverable/non-recoverable tax treatment.
- Verify landed-cost allocation by value, quantity, weight and volume.
- Verify late landed costs are divided correctly between remaining inventory and previously sold/disposed quantities.
- Verify purchase returns use original receipt cost and landed-cost allocation.
- Verify sales dispatch uses the source warehouse average at actual dispatch time.
- Verify historical sales costs do not change after later purchases.
- Verify accepted sales returns use original sale cost and recalculate the receiving warehouse average.
- Verify rejected and damaged returns do not enter available stock.
- Verify damage, count shortage and count surplus cost treatment.
- Verify transfer dispatch, transit valuation, partial receipt and destination average.
- Verify transit losses use the original cost of affected quantities.
- Verify negative-stock provisional cost and subsequent cost adjustments.
- Verify foreign-currency conversion and settlement exchange differences.
- Verify late/backdated operations and closed-period controls.
- Verify precision, currency rounding and absence of floating-point calculations.
- Verify concurrent receipts and issues cannot corrupt weighted average.
- Verify cost movement, stock balance and journal posting are atomic and idempotent.
- Verify historical cost snapshots remain unchanged after corrections and method changes.
- Verify future costing-method architecture does not require rewriting historical records.

Physical table names, exact columns, indexes, constraints, costing-balance storage and FIFO layer structures remain subject to detailed physical schema review.

### Damage Classification and Physical Write-Off — approved clarification

- Classifying goods as damaged or quarantined is a condition change,
  not an automatic physical stock removal.
- Goods that remain physically present retain their carrying value
  and remain included in total quantity_on_hand, but are unavailable
  for sale and reservation.
- When damaged goods are physically destroyed, disposed of, or confirmed
  lost, a separate authorized write_off movement removes their quantity
  and recognizes the applicable inventory loss at the recorded carrying
  cost.
- The condition event and any later write-off must remain separately
  traceable; neither may erase the original physical or cost history.
## DR-028: Inventory Movement Posting Integrity
Status: OPEN

Design decision: APPROVED - physical schema, implementation and tests pending.

Purpose:
Define exact physical stock effects, warehouse requirements, immutable
posting, and atomic inventory movement processing.

### Approved Design Decisions

1. Every posted movement quantity and base_quantity must be strictly
   positive. Direction is determined exclusively by movement_type.
   Negative quantities must never be used to reverse movement direction.

2. The approved movement types and their physical effects are:

   - opening:
     Increases physical on-hand stock in one warehouse through an
     authorized opening-balance operation with a documented basis.

   - purchase:
     Increases physical on-hand stock only for quantities actually
     received, inspected where required, and accepted into the
     destination warehouse.

   - sale:
     Decreases physical on-hand stock when goods are physically
     dispatched from the source warehouse.

   - return_in:
     Increases physical on-hand stock only after customer-returned
     goods are physically received, inspected, and accepted into
     saleable stock.

   - return_out:
     Decreases physical on-hand stock when goods are physically
     dispatched from the business to a supplier as an accepted
     purchase return.

   - transfer_out:
     Decreases physical on-hand stock at the source warehouse when
     goods are physically dispatched. The same dispatched quantity
     must be recorded in the linked transfer's in-transit records
     within the same atomic operation.

   - transfer_in:
     Decreases the linked transfer's in-transit quantity and
     increases physical on-hand stock at the destination warehouse
     only for quantities physically received and accepted.

   - adjustment_in:
     Increases physical on-hand stock in one warehouse through an
     authorized and documented positive adjustment.

   - adjustment_out:
     Decreases physical on-hand stock in one warehouse through an
     authorized and documented negative adjustment.

   - write_off:
     Decreases physical on-hand stock only when goods are physically
     disposed of, destroyed, or confirmed lost. It records the applicable
     carrying-cost loss and must reference an authorized source operation.
3. The former generic adjustment movement type is replaced by
   adjustment_in and adjustment_out. New postings must not use
   the ambiguous adjustment type.

4. Required warehouse semantics:

   - opening, purchase, return_in, adjustment_in, adjustment_out,
     and write_off affect exactly one warehouse through warehouse_id.
   - sale and return_out affect exactly one source warehouse.
   - transfer_out identifies the source warehouse.
   - transfer_in identifies the destination warehouse.
   - A transfer must identify distinct source and destination
     warehouses belonging to the same business.
   - A transfer must preserve its in-transit quantity and value
     between dispatch and accepted receipt.
   - In-transit goods are not available for sale or reservation.
   - A movement must not silently affect an unrelated warehouse.

5. Reservations and reservation releases are not physical inventory
   movements. They affect reserved and available quantities only.
   They must not change quantity_on_hand.

6. Stock-count shortages must use adjustment_out and stock-count
   surpluses must use adjustment_in. Such movements must be linked
   to the approved stock count and follow DR-025, including its
   selected counting mode and freeze rules.

7. Every movement must reference records belonging to the same
   business. Product, unit, warehouse, source document, transfer,
   and responsible actor relationships must be validated both
   by application rules and database constraints where applicable.

8. The product unit must be valid for that product. quantity and
   unit_id must convert deterministically to base_quantity using
   the approved product-unit conversion definition. Exact decimal
   arithmetic must be used.

9. Posted inventory movements are immutable. They cannot be
   directly edited or deleted. Corrections must use new,
   authorized, auditable compensating movements linked to the
   original movement and correction reason.

10. Posting must be atomic. The movement record, affected balance
    projections, transfer in-transit records or balances, relevant
    source-document links, costing effects, and accounting effects
    must commit together where applicable.

11. If any required part fails, the entire posting transaction
    must roll back. No partial movement, balance, transfer, or
    accounting effect may remain.

12. Every logical posting must use the stable operation_id rules
    defined by DR-026. Retries must return the original result
    without duplicating physical or financial effects.

13. Concurrent operations must lock or otherwise serialize the
    affected inventory and transfer records, recheck available
    quantities and business rules inside the transaction, and
    preserve deterministic lock ordering.

14. Negative stock remains prohibited by default. Any authorized
    negative-stock behavior must follow DR-023 and DR-027.

15. Transfer dispatch and receipt are separate physical events.
    Partial dispatches and partial receipts are supported. Each
    accepted receipt must not exceed the remaining dispatched
    in-transit quantity. Undispatched or unreceived quantities
    must remain visible in the transfer lifecycle.

16. Physical dispatch and receipt must follow DR-031. Invoice
    creation, order acceptance, return approval, or payment alone
    must not create a physical movement without the required
    physical event.

### Required Tests

- Test every approved movement type and its exact stock direction.
- Reject zero and negative movement quantities.
- Reject invalid source/destination warehouse combinations.
- Reject cross-business product, unit, warehouse, and document links.
- Reject units that are not valid for the product.
- Verify base-quantity conversion and decimal precision.
- Verify transfer dispatch increases in-transit quantity and
  reduces source stock atomically.
- Verify partial transfer receipt reduces in-transit quantity
  and increases destination stock atomically.
- Reject receipt quantities exceeding dispatched in-transit stock.
- Verify in-transit stock cannot be sold or reserved.
- Verify reservations do not create physical movements.
- Verify stock-count adjustments follow DR-025.
- Verify posted movements cannot be edited or deleted.
- Verify compensating corrections preserve original history.
- Verify operation retries do not duplicate movements.
- Verify concurrent postings cannot violate stock constraints.
- Force a failure during multi-record posting and verify complete
  transaction rollback, including balances and accounting effects.


### Condition Changes and Physical Write-Off

- `damage` is not a physical movement type. Reclassification to damaged
  or quarantined stock is recorded through append-only condition events.
- `write_off` is a physical outbound movement used only when goods
  physically leave stock through disposal, destruction, or confirmed loss.
- A condition change preserves total quantity_on_hand and updates only
  the relevant condition quantities and saleability.
- Every posted inventory movement, including compensating movements,
  requires a stable operation_id governed by DR-026.
- Condition events that change business state also require stable
  operation identity and idempotent posting.
## DR-029: Inventory Database Constraints and Indexes
Status: OPEN

Design decision: APPROVED - physical schema, implementation and tests pending.

Purpose:
Enforce inventory ownership, uniqueness, historical integrity,
and query performance through PostgreSQL-compatible database
constraints and indexes.

### Approved Design Decisions

1. Business ownership must be enforced through composite foreign
   keys wherever a child record references a business-owned parent.
   Relevant relationships must include business_id in both the
   referenced unique key and the foreign-key relationship.

2. A record must never reference a product, warehouse, unit,
   reservation, transfer, stock count, or source document owned
   by another business.

3. Products:
   - Product identifiers are unique within their owning business.
   - Non-null SKU values must be unique within a business.
   - Nullable SKU values may remain absent.
   - Product and warehouse relationships must preserve business
     ownership through composite constraints.

4. Barcodes:
   - Barcode values must be unique within a business for the
     applicable barcode namespace and format.
   - Null or absent optional barcode values are permitted.
   - The schema must support multiple barcodes per product
     through a separate product-barcode relation where needed.
   - A barcode must never be assigned to products belonging
     to different businesses within the same uniqueness scope.

5. Operation identifiers:
   - operation_id must be unique across all logical state-changing
     operations within a business, regardless of operation type
     or device.
   - The database must enforce the business_id + operation_id
     uniqueness rule defined by DR-026.
   - Reuse with a different canonical payload must be rejected
     and recorded as an idempotency conflict.

6. Product unit conversions:
   - A conversion pair must be unique within its business and
     product for the same from_unit_id and to_unit_id.
   - Directionality must be preserved unless a later explicit
     schema design defines a canonical bidirectional conversion.
   - Referenced units must be valid for the same product and
     business.

7. Stock counts:
   - A product may appear only once within a stock-count document.
   - Enforce uniqueness using the stock-count identifier and
     product identifier, together with business ownership.
   - Recounts and count events must use their own documented
     append-only event model rather than duplicate count lines.

8. Stock transfers:
   - A product may appear only once as a transfer line within
     one transfer document.
   - Enforce uniqueness using the transfer identifier and
     product identifier, together with business ownership.
   - Multiple dispatch events and multiple partial receipt events
     remain allowed against the same transfer line.
   - Event uniqueness must prevent duplicate dispatch or receipt
     posting without preventing legitimate partial events.

9. Historical references:
   - Records referenced by posted inventory, financial, invoice,
     return, transfer, reservation, or audit history must not be
     physically deleted through ordinary application operations.
   - Use restrictive foreign-key deletion behavior for historical
     references.
   - Do not cascade-delete posted movements, ledger entries,
     invoices, receipts, or audit history.
   - Use archive, inactive, or disabled states where appropriate.
   - Corrections must use documented compensating records.

10. Required inventory lookup indexes must cover common access
    patterns, including:
    - business_id + product_id + warehouse_id for balances.
    - business_id + warehouse_id + created_at for warehouse
      movement history.
    - business_id + product_id + created_at for product history.
    - business_id + operation_id for idempotency lookup.
    - business_id + transfer_id and transfer-line references
      for transfer dispatch and receipt history.
    - business_id + stock_count_id for count-line lookup.
    - business_id + reservation status and warehouse/product
      references for active reservation lookup.
    - business_id + source_document_type + source_document_id
      where source-document lookup is required.

11. Index definitions must match actual foreign-key and query
    access patterns. Avoid redundant indexes that duplicate
    existing unique constraints or primary-key indexes.

12. PostgreSQL implementation must use compatible composite
    foreign keys, UNIQUE constraints, CHECK constraints, partial
    unique indexes where nullable identifiers require them,
    and exact NUMERIC types for quantities and costs.

13. Database constraints are a final integrity boundary and do
    not replace application authorization, validation, or audit
    requirements.

14. Physical schema implementation must verify query plans using
    representative EXPLAIN and EXPLAIN ANALYZE checks after
    realistic test data exists.

### Required Tests

- Attempt cross-business product, warehouse, unit, and document
  references and verify database rejection.
- Attempt duplicate SKU values within one business.
- Attempt duplicate non-null barcode values within the defined
  business scope.
- Verify identical SKU or barcode values in separate businesses
  follow the approved isolation rules.
- Attempt duplicate business-wide operation identifiers across
  different operation types and devices.
- Attempt duplicate product-unit conversion pairs.
- Attempt duplicate product lines within one stock count.
- Attempt duplicate product lines within one transfer.
- Verify multiple legitimate partial dispatch and receipt events
  remain possible.
- Attempt deletion of historically referenced inventory and
  financial records and verify restrictive behavior.
- Verify no cascade deletion removes historical movements,
  invoices, ledger entries, or audit records.
- Verify reservation and movement lookup indexes support
  representative queries.
- Verify all constraints and indexes are compatible with the
  selected PostgreSQL version.


### Inventory Condition Constraints and Indexes

- Enforce non-negative condition quantities.
- Enforce quantity_sellable + quantity_quarantined + quantity_damaged
  = max(quantity_on_hand, 0).
- Enforce quantity_reserved <= quantity_sellable.
- Enforce business ownership consistency for condition events and
  their product, warehouse, actor, and source-document references.
- Preserve append-only condition event history.
- Add indexes for business_id, product_id, warehouse_id, condition,
  and event timestamp as appropriate.
- Enforce idempotency for condition-changing operations.
- Condition projections must be rebuildable from authoritative movement
  and condition-event history.
## DR-030: Independent Purchase Orders Per Supplier
Status: DESIGN APPROVED - implementation pending

Purpose:
Ensure that each supplier has an independent purchase order and
independent commercial, delivery, cancellation, and financial lifecycle.

Approved Design Decisions:

1. Every purchase order must belong to exactly one requesting
   business and one supplying business.
2. A shopping cart may contain products from multiple suppliers,
   but submitting it must create separate purchase orders for each
   supplier.
3. Each purchase order must have its own unique order number,
   status, approval history, agreed prices, quantities, and dates.
4. Each supplier may access only the purchase orders addressed
   to that supplier, subject to authorized permissions.
5. Acceptance, rejection, modification, cancellation, or delivery
   of one supplier's order must not change another supplier's order.
6. Each order must preserve the requesting business's identity
   and the supplying business's identity.
7. Orders created from one shopping cart may retain a shared
   originating cart or purchase-session reference for reporting.
8. The shared cart reference must never merge the independent
   orders or their financial records.
9. Every order must preserve its original request and subsequent
   supplier proposals and requester decisions.
10. Purchase orders remain separate from invoices, reservations,
    shipments, and payment records, with explicit relationships
    between the relevant documents.
11. Cross-business access must be authorized and must not expose
    either business's private accounting records to the other.
12. Implementation must support partial acceptance, rejection
    of individual items, and explicit acceptance of proposed changes.
13. Each order's lifecycle and audit history must remain independent.

Implementation and tests pending.

## DR-031: Physical Dispatch and Invoice-Linked Returns
Status: DESIGN APPROVED - implementation pending

Purpose:
Ensure inventory changes reflect actual physical dispatch and
actual accepted returns, without duplicate stock movements.

Approved Design Decisions:

1. Creating or sending a purchase request must not reduce physical
   inventory.
2. Accepting a purchase request must not by itself reduce physical
   inventory.
3. A reservation may reduce available stock but must not reduce
   quantity_on_hand.
4. Physical stock-out must occur when goods actually leave the
   supplying warehouse through an authorized dispatch operation.
5. The dispatch operation must record the business, warehouse,
   products, quantities, responsible user, timestamp, and source
   documents.
6. Dispatch quantities must be validated against the agreed order
   quantities and any previously dispatched quantities.
7. A dispatch must create the required physical inventory movement
   exactly once.
8. Dispatch, its inventory movement, and its source-document links
   must be committed atomically.
9. Repeated requests or retries must not create duplicate dispatches
   or duplicate stock deductions.
10. The dispatch record must be linked to the relevant purchase
    order and the appropriate sales invoice or authorized source
    document.
11. The system must preserve the original invoice and must never
    create a new invoice merely to represent a return.
12. Every return must be recorded as a separate return document
    linked to the original invoice and relevant invoice items.
13. A return must identify the original product, quantity, unit,
    value, reason, receiving warehouse, responsible users, and
    relevant timestamps.
14. Returned goods must not increase physical inventory merely
    because a return was requested or approved commercially.
15. Inventory must increase only after the goods are physically
    received, inspected, and accepted for return to stock.
16. Goods rejected during inspection must be recorded separately
    and must not increase available stock.
17. Partial returns are supported.
18. Cumulative accepted return quantities must not exceed the
    eligible quantities from the original invoice, after accounting
    for previous returns.
19. A return must produce the appropriate inventory movement and
    financial adjustment without creating a new sale or purchase.
20. Returns must preserve the original invoice and complete audit
    history.
21. Cancellation of an order must never automatically restore
    goods already dispatched.
22. Physically returned goods must pass through the actual return
    and receipt process.
23. Post-dispatch cancellation requires the supplier's explicit
    approval under the approved purchase-order cancellation rules.
24. Partial delivery quantities remain recorded and cannot be erased.
25. All dispatch and return operations must support idempotency,
    transactional consistency, and auditability.

Implementation and tests pending.


### Additional clarification: One physical movement per real event

- Invoice creation or posting alone does not prove dispatch or receipt.
- Sales stock-out occurs at actual physical dispatch.
- Purchase stock-in occurs at actual receipt and acceptance.
- An immediate sale may combine invoice posting and dispatch atomically, but creates exactly one stock movement.
- A later dispatch or receipt creates the movement through its own physical event record.
- Return approval alone does not change stock; accepted physical receipt is required.
- Source-document links and idempotency must prevent duplicate movements.

## DR-032: Invoice Settlement and Final Closure
Status: DESIGN APPROVED - implementation pending

Purpose:
Define when an invoice is financially and operationally settled,
while preserving the separate running-account model for permanent
customers and suppliers.

Approved Design Decisions:

1. An invoice must not be considered finally closed merely because
   goods have physically left the warehouse.
2. The invoice must retain separate information about dispatch,
   delivery confirmation, returns, payments, and outstanding
   financial amounts.
3. For invoices requiring direct settlement, final closure requires
   confirmation of the applicable delivery requirements, resolution
   of pending returns, and complete financial settlement.
4. Partial payments do not constitute full settlement.
5. Accepted returns must adjust the original invoice's eligible
   financial amount.
6. The final payable amount must reflect the original invoice value,
   accepted returns, approved discounts, and other authorized
   adjustments.
7. Payments received must be compared with the final payable amount.
8. If the customer owes a remaining amount, that amount must be
   collected before final closure.
9. If the customer has paid more than the final payable amount,
   the excess must be refunded and the refund recorded.
10. An invoice must not be finally closed while an applicable
    delivery confirmation, return, refund, collection, or settlement
    operation remains unresolved.
11. When the financial balance is zero and all applicable
    operational requirements are complete, the invoice may be
    finally closed.
12. Final closure must record the responsible user, timestamp,
    and relevant settlement references.
13. Closed invoices must remain available for audit and reporting.
14. Corrections must use documented adjustment or reversal records,
    never silent deletion or direct balance alteration.
15. The system must distinguish between invoice document status,
    delivery status, return status, and financial settlement status.
16. Permanent customer and supplier running accounts are handled
    by DR-033. Their transactions must not require allocating every
    payment to an individual invoice.
17. In running-account mode, invoices remain preserved as source
    documents for ledger entries. Account settlement is determined
    by the overall account balance and its recorded movements.
18. The running-account model must not be confused with direct
    invoice-by-invoice settlement.
19. No excess customer credit resulting from an accepted return
    may be transferred automatically to a future invoice.
20. Any amount owed back to the customer must be refunded and
    recorded against the relevant original transaction before
    the applicable settlement is finalized.

Implementation and tests pending.


### Additional clarification: Authorized invoice settlement mode

- Each sales invoice has a settlement mode selected by an authorized user:
  - direct_settlement
  - running_account
- The choice is recorded per invoice with actor and timestamp.
- A later change to business defaults does not alter an existing invoice's selected mode.
- After posting, changing the mode requires an authorized and audited correction process.
- In direct_settlement mode, final financial closure requires settlement of the adjusted invoice amount and resolution of applicable returns/refunds.
- In running_account mode, the invoice may complete its operational lifecycle after delivery and return requirements are resolved, while the customer's overall account balance remains outstanding.
- Operational invoice closure is not proof of payment.
- General account payments do not require invoice allocation. Optional allocations must not create duplicate accounting effects.
- Document, delivery, return, and financial-account states must remain distinguishable.
- An excess amount owed back to a customer under direct settlement is refunded, not silently carried into a future invoice.

## DR-033: General Running Account Ledger
Status: DESIGN APPROVED - implementation pending

Purpose:
Provide a universal running-account ledger for customers and
suppliers across all supported commercial sectors.

Approved Design Decisions:

1. The running-account ledger is a general commercial foundation
   and must not be limited to grocery stores, food products, or
   any specific business category.
2. It must support customers and suppliers and be reusable by
   different business operations.
3. Every account must belong to a specific business and an identified
   customer or supplier.
4. The same external customer or supplier may have separate
   accounts with different businesses.
5. Account records and balances must remain isolated between
   businesses.
6. Every posted sale or other authorized amount owed by a customer
   increases the customer's debit balance.
7. Every posted purchase or other authorized amount owed to a
   supplier increases the business's payable balance.
8. Customer payments reduce the customer's outstanding debit balance.
9. Payments made to suppliers reduce the business's payable balance.
10. Accepted returns reduce the relevant customer's outstanding
    balance or create an amount refundable to the customer.
11. Accepted supplier returns reduce the relevant payable balance
    or create an amount refundable by the supplier.
12. Approved discounts and financial adjustments must be represented
    by explicit ledger entries.
13. Every ledger movement must preserve its amount, currency,
    direction, date, reference, source document, actor, and
    operation identifier.
14. Ledger entries must be append-only. Corrections must use
    compensating or adjustment entries with documented reasons.
15. The account balance must be derived from its posted ledger
    movements, not manually overwritten.
16. A customer's payment must be allowed without assigning it to
    a particular invoice.
17. The default running-account workflow must not require FIFO
    allocation or manual invoice allocation for every payment.
18. New purchases may be added to an existing running account
    while previous amounts remain unpaid, subject to business
    permissions and any configured credit controls.
19. Original invoices and transaction documents must remain
    separately preserved and linked to their ledger entries.
20. The ledger must display a chronological list of purchases,
    payments, returns, refunds, discounts, and adjustments.
21. The ledger must display opening balance, total debits, total
    credits, and current balance for a selected period.
22. The system must support a balance owed by the customer,
    a zero balance, or an amount owed to the customer.
23. Supplier accounts must use the same ledger principles with
    the appropriate direction of obligations.
24. The system must support different product types, units,
    currencies, and commercial sectors without hardcoded
    product-category assumptions.
25. Product quantities and invoice line details remain in their
    original commercial documents. The ledger stores financial
    effects and document references rather than duplicating
    all invoice item details.
26. Each ledger entry must be linked to its business and account,
    and where applicable to the originating invoice, payment,
    return, refund, or adjustment.
27. Duplicate financial posting must be prevented through unique
    operation identifiers and transactional controls.
28. Account statements must be printable and exportable, with
    date-range filtering and traceability to source documents.
29. Access to account balances and statements must follow the
    business's role and permission system.
30. The system must not automatically transfer a refundable
    balance to a future invoice. Refunds and future transactions
    must be separately recorded.
31. Ledger totals and balances must be calculated using exact
    decimal database types, never floating-point arithmetic.
32. Financial posting and corresponding source-document updates
    must be atomic and auditable.

Implementation and tests pending.

### Additional clarification: Optional allocations and invoice modes

- Running-account payments may remain unallocated to individual invoices.
- An unallocated confirmed payment affects the contact's running account once.
- Optional allocations explain application to documents but do not create another payment or accounting effect.
- Sales invoices may use direct_settlement or running_account mode as selected by an authorized user.
- Running-account invoice operational completion does not settle the customer's overall account.
- Contact account balances must reconcile with posted accounting entries and must not be calculated by summing invoice payment_status values.

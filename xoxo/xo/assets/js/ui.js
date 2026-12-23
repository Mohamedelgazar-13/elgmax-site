/* ELG MAX ERP — إعدادات العرض (اللغة / حجم الخط / نوع الخط / الكثافة) + الترجمة الإنجليزية */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const P = { lang: localStorage.getItem("elg_lang") || "ar", fs: localStorage.getItem("elg_fs") || "", font: localStorage.getItem("elg_font") || "", dens: localStorage.getItem("elg_dens") || "cozy" };
  const FONTS = { "Cairo": "Cairo:wght@400;600;700", "IBM Plex Sans Arabic": "IBM+Plex+Sans+Arabic:wght@300;400;500;600", "Cairo": "Cairo:wght@300;400;600", "Tajawal": "Tajawal:wght@300;400;500", "Almarai": "Almarai:wght@300;400;700", "Noto Kufi Arabic": "Noto+Kufi+Arabic:wght@300;400;500", "Inter": "Inter:wght@300;400;500" };
  const FS = { sm: "13px", md: "15px", lg: "17px", xl: "19px" };

  function apply() {
    const h = document.documentElement;
    h.lang = P.lang; h.dir = P.lang === "en" ? "ltr" : "rtl";
    if (P.fs && FS[P.fs]) h.style.setProperty("--fs", FS[P.fs]);
    h.dataset.dens = P.dens; h.dataset.tile = P.tile;
    if (P.font && FONTS[P.font]) {
      const id = "ufont-" + P.font.replace(/\W/g, "");
      if (!document.getElementById(id)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.id = id; l.href = "https://fonts.googleapis.com/css2?family=" + FONTS[P.font] + "&display=swap"; document.head.appendChild(l); }
      h.style.setProperty("--ufont", '"' + P.font + '"');
    } else h.style.removeProperty("--ufont");
  }
  P.tile = localStorage.getItem("elg_tile") || "wide";
  const save = () => { localStorage.setItem("elg_lang", P.lang); P.fs ? localStorage.setItem("elg_fs", P.fs) : localStorage.removeItem("elg_fs"); localStorage.setItem("elg_font", P.font); localStorage.setItem("elg_dens", P.dens); localStorage.setItem("elg_tile", P.tile); };

  /* ───── الترجمة (عربي ← إنجليزي) ───── */
  const D = {
    "الرئيسية": "Home", "صندوق الوارد (الاعتمادات)": "Inbox (approvals)", "المبيعات": "Sales", "المشتريات والتوريد": "Purchases & Supply", "نقطة البيع": "Point of Sale", "المخازن والأصناف": "Warehouses & Items",
    "السيلر والموردون": "Sellers & Suppliers", "الشحن": "Shipping", "المدفوعات": "Payments", "المحاسبة": "Accounting", "التقارير": "Reports", "الموارد البشرية": "Human Resources", "التسويق": "Marketing", "خدمة العملاء": "Customer Service",
    "الهيكل التنظيمي": "Organization", "الربط والتكامل": "Integrations", "الإعدادات": "Settings", "الحسابات العامة": "General Accounts",
    "أمر توريد مخزني": "Goods Receipt Order", "أمر صرف مخزني": "Goods Issue Order", "أوامر التوريد المخزني": "Goods Receipt Orders", "أوامر الصرف المخزني": "Goods Issue Orders", "استلام بضاعة السيلر": "Seller Goods Receiving",
    "الأصناف": "Items", "الأقسام": "Departments", "التذاكر": "Tickets", "التسويات والعمولات": "Settlements & Commissions", "التسويات": "Adjustments", "التصنيفات (أصناف/عملاء/موردين)": "Categories (items / customers / suppliers)",
    "الجرد": "Stocktaking", "الحضور": "Attendance", "الحملات": "Campaigns", "الفترات المحاسبية": "Accounting Periods", "الفروع": "Branches", "القيود اليومية": "Journal Entries", "الكوبونات والعروض": "Coupons & Offers",
    "المخازن": "Warehouses", "المرتبات": "Payroll", "المستخدمون والصلاحيات": "Users & Permissions", "الموردون": "Suppliers", "الموظفون": "Employees", "الميزانية العمومية": "Balance Sheet", "الورديات": "Shifts",
    "بيانات الشركة والهوية": "Company & Branding", "بيع بالأمانة": "Consignment Sales", "بيع على المكشوف": "Drop-ship Sales", "تتبع دورة المستندات": "Document Cycle Tracking", "تحصيل COD وتسويته": "COD Collection & Settlement",
    "تحليل المبيعات": "Sales Analytics", "تحليل المشتريات": "Purchase Analytics", "تحويلات بين المخازن": "Stock Transfers", "تسويات الدفع": "Payment Settlements", "تطبيق السيلر": "Seller App", "تقرير تفصيلي بأرقام الفواتير": "Detailed Invoice Report",
    "حافظة الشيكات": "Cheque Portfolio", "حركة المخزون": "Stock Movements", "حسابات الشركاء والسيلر": "Partner & Seller Accounts", "دفترة (سحب البيانات)": "Daftra (data pull)", "دليل الحسابات": "Chart of Accounts", "ربط الحسابات": "Account Mapping",
    "سجل التدقيق": "Audit Log", "سندات الصرف": "Payment Vouchers", "سندات القبض": "Receipt Vouchers", "شاشة الكاشير": "Cashier Screen", "شركات الدفع": "Payment Companies", "شركات الشحن": "Shipping Companies",
    "طلبات الاسترجاع": "Return Requests", "طلبات الموقع (Shopify)": "Website Orders (Shopify)", "فواتير البيع": "Sales Invoices", "فواتير الشراء": "Purchase Invoices", "قائمة الدخل": "Income Statement", "قوائم الأسعار": "Price Lists",
    "كشوف حساب السيلر": "Seller Statements", "مخزون السيلرز": "Sellers' Stock", "مراكز التكلفة": "Cost Centers", "مرتجعات المبيعات": "Sales Returns", "مرتجعات المشتريات": "Purchase Returns", "منتجات السيلرز": "Sellers' Products",
    "ميزان المراجعة": "Trial Balance", "السيلرز": "Sellers", "الشحنات": "Shipments", "العملاء": "Customers", "العمليات": "Transactions",
    "مرحباً": "Welcome", "مبيعات اليوم": "Today's sales", "مبيعات الشهر": "This month's sales", "مشتريات الشهر": "This month's purchases", "رصيد الخزينة": "Cash balance", "مستندات قيد التنفيذ": "Documents in progress",
    "شيكات مستحقة خلال 7 أيام": "Cheques due within 7 days", "منتجات سيلر منخفضة / نافدة": "Low / out-of-stock seller items", "طلبات بانتظار الاعتماد": "Awaiting approval", "قريباً": "Soon",
    "هذه الشاشة قيد التجهيز وستتاح في تحديث قادم.": "This screen is being prepared and will be available in an upcoming update.",
    "حفظ": "Save", "إلغاء": "Cancel", "إضافة": "Add", "تعديل": "Edit", "حذف": "Delete", "فتح": "Open", "بحث": "Search", "عرض": "Show", "طباعة": "Print", "طباعة / PDF": "Print / PDF", "السابق": "Previous", "التالي": "Next",
    "‹ القائمة": "‹ List", "نسخة مماثلة": "Duplicate", "مراجعة": "Review", "اعتماد": "Approve", "ترحيل": "Post", "إرجاع لمسودة": "Return to draft", "رفض": "Reject", "نشط": "Active", "موقوف": "Inactive", "غير نشط": "Inactive", "الحالة": "Status",
    "مسجل (مسودة)": "Draft", "تمت المراجعة": "Reviewed", "معتمد": "Approved", "مرحّل": "Posted", "كل الحالات": "All statuses", "مسودة": "Draft", "مؤكد": "Confirmed", "ملغي": "Cancelled",
    "الرقم": "No.", "التاريخ": "Date", "الإجمالي": "Total", "المجموع": "Subtotal", "الخصم": "Discount", "المصروفات/الإيرادات": "Charges / income", "الكمية": "Qty", "السعر": "Price", "خصم": "Disc.", "الصنف": "Item", "الوصف": "Description",
    "المورد": "Supplier", "العميل": "Customer", "المخزن": "Warehouse", "الفرع": "Branch", "مركز التكلفة": "Cost center", "ملاحظات": "Notes", "الاسم": "Name", "الكود": "Code", "الهاتف": "Phone", "البريد": "Email", "العنوان": "Address",
    "البريد الإلكتروني": "Email", "كلمة المرور": "Password", "تسجيل الدخول": "Sign in", "دخول": "Sign in", "الدور": "Role", "الصلاحيات": "Permissions", "كلمة مرور جديدة": "New password", "إضافة مستخدم": "Add user",
    "فاتورة شراء جديدة": "New purchase invoice", "+ بند": "+ Line", "+ مصروف / إيراد": "+ Expense / income", "مصروفات / إيرادات على الفاتورة": "Expenses / income on invoice", "مصروف": "Expense", "إيراد": "Income",
    "الإعدادات": "Settings", "المظهر": "Appearance", "اللغة": "Language", "حجم الخط": "Font size", "نوع الخط": "Font", "الكثافة": "Density", "صغير": "Small", "متوسط": "Medium", "كبير": "Large", "أكبر": "Extra large", "مريح": "Comfortable", "مضغوط": "Compact", "الافتراضي": "Default",
    "عربي": "Arabic", "الإنجليزية": "English", "لا توجد سجلات.": "No records.", "لا توجد عناصر.": "No items.", "لا توجد مستندات.": "No documents.", "لا توجد شيكات.": "No cheques.", "لا توجد قيود.": "No entries.",
    "ميزان المراجعة": "Trial Balance", "الحساب": "Account", "مدين": "Debit", "دائن": "Credit", "البند": "Line", "المبلغ": "Amount", "الأصول": "Assets", "الخصوم": "Liabilities", "حقوق الملكية": "Equity", "الإيرادات": "Revenue", "المصروفات": "Expenses",
    "من": "From", "إلى": "To", "تسجيل": "Create", "مشاهدة": "View", "الطريقة": "Method", "نقدي": "Cash", "شيك": "Cheque", "تحويل بنكي": "Bank transfer", "رقم الشيك": "Cheque no.", "البنك": "Bank", "تاريخ الاستحقاق": "Due date",
    "شيكات واردة (قبض)": "Incoming cheques", "شيكات صادرة (دفع)": "Outgoing cheques", "تحصيل": "Collect", "ارتداد": "Bounce", "صرف": "Pay", "إرجاع": "Return", "في الحافظة": "In portfolio", "تم التحصيل": "Collected", "مرتد": "Bounced", "صادر": "Issued", "تم الصرف": "Paid", "مرتجع": "Returned",
    "التقاط": "Pick", "تجهيز": "Pack", "تسليم للعميل": "Delivered", "بدء الالتقاط": "Start picking", "تم التجهيز": "Packed", "تم التسليم للعميل": "Delivered to customer", "مكان التسكين": "Storage location",
    "الأقسام ": "Sections", "التصنيفات": "Categories", "حد الائتمان": "Credit limit", "مدة الائتمان (يوم)": "Credit days", "الباركود": "Barcode", "سعر البيع": "Sale price", "التكلفة": "Cost", "الوحدة": "Unit", "الماركة": "Brand", "السيلر": "Seller", "السيلر ": "Seller",
    "المتاح": "Available", "متاح": "Available", "محجوز": "Reserved", "تالف": "Damaged", "نفد": "Out of stock", "منخفض": "Low", "تغيير الحد": "Change threshold", "الكل": "All", "اللون الرئيسي": "Primary color", "الخط": "Font", "الشعار (JPG أو PNG)": "Logo (JPG or PNG)", "رجوع للافتراضي": "Reset to default",
    "بيانات الشركة والهوية ": "Company & Branding", "جارٍ التحميل…": "Loading…", "غير مصرح": "Not authorized", "خروج": "Sign out", "تبديل الشركة": "Switch company", "صندوق الوارد": "Inbox", "فرد الكل": "Expand all", "جمع الكل": "Collapse all", "تصغير / تكبير القائمة": "Collapse / expand menu",
    "اعتماد الكل": "Approve all", "رفض الكل": "Reject all", "معلّق": "Pending", "مرفوض": "Rejected", "الحالة ": "Status", "المصدر": "Source", "النوع": "Type", "العدد": "Count", "قيد التنفيذ": "In progress", "بانتظارك": "Awaiting you",
    "رقم الفاتورة": "Invoice no.", "الطرف": "Party", "رقم التتبع": "Tracking no.", "رقم التتبع / العملية": "Tracking / transaction no.", "شركة الشحن / التحصيل": "Shipping / collection company", "تحليل": "Analytics", "حسب": "By", "قارن بالفترة السابقة": "Compare with previous period",
    "اليوم": "Day", "الشهر": "Month", "الصنف ": "Item", "القسم (تصنيف الصنف)": "Department (item category)", "العميل/المورد": "Customer / supplier", "النسبة": "Share", "عدد المستندات": "Documents", "القيمة": "Value",
    "+ إضافة": "+ Add", "+ سند قبض جديد": "+ New receipt voucher", "+ سند صرف جديد": "+ New payment voucher", "+ فاتورة بيع جديدة": "+ New sales invoice", "+ فاتورة شراء جديدة": "+ New purchase invoice", "+ استلام جديد": "+ New receiving", "+ قيد يدوي / افتتاحي": "+ Manual / opening entry",
    "تأكيد الاستلام": "Confirm receiving", "+ منتج موجود": "+ Existing product", "+ منتج جديد": "+ New product", "منتج جديد": "New product", "للشحنة فقط": "Shipment only", "تعديل الاتفاق": "Agreement change", "حفظ وترحيل": "Save & post", "تطبيق": "Apply",
    "هامش الربح على التكلفة %": "Profit margin on cost %", "قوائم الأسعار ": "Price Lists", "المستخدمون والصلاحيات ": "Users & Permissions", "حفظ الصلاحيات": "Save permissions", "الشاشة / التقرير": "Screen / report", "مالك": "Owner", "مدير": "Manager", "محاسب": "Accountant", "موظف": "Employee", "مشاهد": "Viewer",
    "كل الصلاحيات": "All permissions", "التاريخ ": "Date", "تاريخ الاستلام": "Receiving date", "رقم الفاتورة / المرجع": "Invoice / reference no.", "المنتج": "Product", "سعر التسوية الحالي": "Current settlement price", "سعر الشحنة الجديد": "New shipment price", "معاملة السعر": "Price treatment", "سعر التسوية": "Settlement price",
    "الطباعة": "Printing", "كل الأقسام": "All sections", "عدد المستندات: ": "Documents: ", "الأقسام ": "Sections"
  };
  const orig = new WeakMap();
  const tr = n => {
    if (n.nodeType === 3) {
      const t = n.nodeValue, k = t.trim(); if (!k || !/[\u0600-\u06FF]/.test(k)) return;
      const e = D[k]; if (e) { orig.set(n, t); n.nodeValue = t.replace(k, e); return; }
      const m = k.match(/^(مرحباً)،\s*(.*)$/); if (m) n.nodeValue = t.replace(k, "Welcome, " + m[2]);
    } else if (n.nodeType === 1) {
      if (n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
      for (const a of ["placeholder", "title"]) { const v = n.getAttribute && n.getAttribute(a); if (v && D[v.trim()]) n.setAttribute(a, D[v.trim()]); }
      n.childNodes.forEach(tr);
    }
  };
  let mo;
  function startI18n() {
    if (mo) mo.disconnect(); if (P.lang !== "en") return;
    tr(document.body);
    mo = new MutationObserver(ms => { mo.disconnect(); ms.forEach(m => { if (m.type === "childList") m.addedNodes.forEach(tr); else if (m.type === "characterData") tr(m.target); }); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ───── لوحة إعدادات العرض ───── */
  function panel() {
    let box = $("#dispPanel"); if (box) { box.classList.toggle("hidden"); return; }
    box = document.createElement("div"); box.id = "dispPanel"; box.className = "disp-panel";
    const seg = (key, opts) => `<div class="seg-row" data-k="${key}">${opts.map(o => `<button data-v="${o[0]}" class="${P[key] === o[0] ? "on" : ""}">${o[1]}</button>`).join("")}</div>`;
    box.innerHTML = `<b>المظهر</b><label>اللغة</label>${seg("lang", [["ar", "عربي"], ["en", "English"]])}
      <label>حجم الخط</label>${seg("fs", [["", "تلقائي"], ["sm", "صغير"], ["md", "متوسط"], ["lg", "كبير"], ["xl", "أكبر"]])}
      <label>نوع الخط</label><select id="dpFont" class="sel"><option value="">الافتراضي (Cairo)</option>${Object.keys(FONTS).map(f => `<option ${P.font === f ? "selected" : ""}>${f}</option>`).join("")}</select>
      <label>شكل بطاقات الشاشات</label>${seg("tile", [["square", "مربعات"], ["round", "دائري"], ["wide", "عريضة"], ["glass", "زجاجي"]])}
      <label>الكثافة</label>${seg("dens", [["cozy", "مريح"], ["compact", "مضغوط"]])}`;
    document.body.appendChild(box);
    box.addEventListener("click", e => {
      const b = e.target.closest("button[data-v]"); if (!b) return; const k = b.parentElement.dataset.k, was = P[k]; P[k] = b.dataset.v; save(); apply();
      b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      if (k === "lang" && was !== P.lang) location.reload();
    });
    $("#dpFont").onchange = e => { P.font = e.target.value; save(); apply(); };
    document.addEventListener("click", e => { if (!box.contains(e.target) && !e.target.closest("#btnDisp") && !box.classList.contains("hidden")) box.classList.add("hidden"); });
    if (P.lang === "en") tr(box);
  }

  function init() {
    apply();
    const top = $(".topbar"), anchor = $("#coSwitch");
    if (top && anchor && !$("#btnDisp")) {
      const b = document.createElement("button"); b.id = "btnDisp"; b.className = "icon-btn"; b.title = "المظهر والخط واللغة";
      b.innerHTML = `<svg class="ic" viewBox="0 0 24 24"><path d="M12 3a9 9 0 100 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.8-1.7H17a4 4 0 004-4c0-4.4-4-8.2-9-8.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/></svg>`;
      b.onclick = panel; top.insertBefore(b, anchor);
    }
    const ll = $("#loginLang"); if (ll) ll.onclick = () => { P.lang = P.lang === "en" ? "ar" : "en"; save(); location.reload(); };
    if (ll) ll.textContent = P.lang === "en" ? "عربي" : "English";
    startI18n();
  }
  document.addEventListener("DOMContentLoaded", init);
  if (document.readyState !== "loading") init();
})();
/* منع تغيير الرقم بعجلة الماوس + لوحة أرقام عشرية على الموبايل */
document.addEventListener("wheel", e => { const t = document.activeElement; if (t && t.type === "number") t.blur(); }, { passive: true });
document.addEventListener("focusin", e => { const t = e.target; if (t && t.type === "number") { t.setAttribute("inputmode", "decimal"); t.setAttribute("step", "any"); } });

document.addEventListener("click", e => { const b = e.target.closest("[data-tile-set]"); if (!b) return; const v = b.dataset.tileSet; localStorage.setItem("elg_tile", v); document.documentElement.dataset.tile = v; document.querySelectorAll("[data-tile-set]").forEach(x => x.classList.toggle("on", x.dataset.tileSet === v)); });

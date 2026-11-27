# گزارش ممیزی مرحله یازدهم — Sabil 0.8.0-rc.3

**دامنه ممیزی:** سخت‌سازی لایه HTTP بک‌اند Express، اعتبارسنجی ورودی‌های API و بازآزمایی رگرسیون.
**وضعیت:** اصلاحات کد و آزمون‌های مستقل موفق؛ آزمون یکپارچه واقعی Express به علت نبود وابستگی‌ها اجرا نشده است. انتشار Production همچنان مسدود است.

## تغییرات
1. درخواست‌های POST، PUT و PATCH در مسیر /api باید application/json با charset اختیاری UTF-8 داشته باشند؛ ورودی نامعتبر با HTTP 415 رد می‌شود.
2. DELETE از الزام Content-Type مستثنا است؛ Origin و CSRF همچنان اجباری‌اند.
3. URLهای خارجی دارای username/password و ورودی‌های بیش از 2048 نویسه رد می‌شوند.
4. آزمون واحد برای Content-Type، charset، URL دارای credential و URL بیش‌ازحد بلند افزوده شد.
5. تست‌های یکپارچه Express نوشته شده‌اند اما به علت نصب‌نبودن وابستگی‌ها اجرا نشده‌اند.

## شواهد آزمون
| آزمون | نتیجه |
|---|---|
| node --check backend/app.js | موفق |
| node --check backend/utils/http.js | موفق |
| node --check tests/backend/api.test.js | موفق |
| تست مستقل | 22/22 موفق |
| frontend smoke | موفق؛ 13 صفحه HTML، 6 دارایی محلی، 6 فایل JS |
| npm install | ناموفق؛ EAI_AGAIN هنگام resolve کردن registry.npmjs.org |

## محدودیت‌ها
- تست کامل Express/Supertest اجرا نشده است.
- package-lock.json تولید نشده است.
- Wrangler/workerd، D1 واقعی، Deploy، backup/restore، تست موبایل و دسترسی از شبکه‌های ایران انجام نشده‌اند.
- نسخه 0.8.0-rc.3 صرفاً Release Candidate است و Production-ready نیست.

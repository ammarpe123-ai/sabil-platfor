# سبیل — چک‌لیست مرحله یازدهم

**نسخه:** 0.8.0-rc.3
**وضعیت:** Release Candidate؛ انتشار عمومی مسدود.

## تکمیل‌شده
- [x] الزام application/json برای POST/PUT/PATCHهای API.
- [x] حفظ DELETE بدون Content-Type با الزام Origin و CSRF.
- [x] رد URL خارجی دارای اطلاعات ورود و URL بیش از 2048 نویسه.
- [x] آزمون واحد برای اعتبارسنجی‌های جدید.
- [x] تست یکپارچه Express نوشته شده؛ اجرای آن منتظر نصب وابستگی‌هاست.
- [x] تست مستقل 22/22 موفق.
- [x] frontend smoke موفق.

## موانع انتشار
1. دسترسی پایدار به npm registry و تولید package-lock معتبر.
2. اجرای npm test کامل شامل Express/Supertest و SQLite واقعی.
3. بررسی Cookie/CSRF/Origin و CRUD روی سرور Express اجراشده.
4. تکمیل D1 UUID، دامنه واقعی، sitemap/robots، متن حقوقی و هویت اپراتور.
5. تنظیم Secrets، migration و Deploy آزمایشی.
6. تست backup/restore، موبایل و دسترسی از شبکه‌های داخل ایران.

**تصمیم:** انتشار عمومی تأیید نمی‌شود.

# mehrava-gold

فروشگاه آنلاین طلا و جواهر مهرآوا — نسخه‌ی جدید و مستقل از وردپرس.

## تکنولوژی‌ها

- Next.js 15 (App Router) · React 19 · TypeScript
- Tailwind CSS
- PostgreSQL + Prisma
- Vitest

## اجرای سریع (ویندوز)

روی `start.cmd` دابل‌کلیک کنید. به ترتیب: ساخت `.env` (اگر نباشد)، نصب وابستگی‌ها (اگر lockfile عوض شده باشد)، اعمال migrationها، seed (فقط وقتی دیتابیس خالی است)، build (فقط وقتی کد عوض شده باشد)، اجرای سایت و باز کردن مرورگر روی `http://localhost:3000`.
با بستن پنجره، سایت متوقف می‌شود. پیش‌نیاز: Node.js 18+ و PostgreSQL در حال اجرا.

## راه‌اندازی دستی

```bash
npm ci
cp .env.example .env         # مقدارها را تنظیم کنید (Prisma فقط .env را می‌خواند)
npm run db:up                # PostgreSQL با Docker — یا PostgreSQL نصب‌شده‌ی محلی، پایین را ببینید
npm run db:migrate
npm run db:seed
npm run dev
```

### PostgreSQL محلی (بدون Docker)

با کاربر `postgres` یک بار اجرا کنید:

```sql
CREATE ROLE mehrava LOGIN PASSWORD 'mehrava_dev' CREATEDB;  -- CREATEDB برای shadow database در prisma migrate dev
CREATE DATABASE mehrava OWNER mehrava;
```

## پنل مدیریت

آدرس: `/admin`. برای ساخت حساب مدیر یا اپراتور (یا تغییر رمز) در ترمینال اجرا کنید:

```bash
npm run admin:create
```

شماره موبایل، نام، نقش و رمز (حداقل ۱۰ کاراکتر، بدون نمایش) پرسیده می‌شود. تغییر رمز، همه‌ی نشست‌های قبلی آن کاربر را می‌بندد.

## دستورها

| دستور | کار |
|---|---|
| `npm run dev` | اجرای محیط توسعه |
| `npm run build` | ساخت نسخه‌ی production |
| `npm test` | اجرای تست‌ها |
| `npm run db:studio` | مشاهده‌ی دیتابیس |

## ساختار

```
prisma/        اسکیمای دیتابیس و seed
public/        تصاویر و فونت‌ها
scripts/       اسکریپت اجرای سریع
src/app/       صفحه‌ها و API
src/components/
src/server/    کاتالوگ، موتور قیمت‌گذاری و نرخ‌ها
tests/
```

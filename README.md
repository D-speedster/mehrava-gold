# mehrava-gold

فروشگاه آنلاین طلا و جواهر مهرآوا — نسخه‌ی جدید و مستقل از وردپرس.

## تکنولوژی‌ها

- Next.js 15 (App Router) · React 19 · TypeScript
- Tailwind CSS
- PostgreSQL + Prisma
- Vitest

## راه‌اندازی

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
src/app/       صفحه‌ها و API
src/components/
src/server/    موتور قیمت‌گذاری و نرخ‌ها
tests/
```

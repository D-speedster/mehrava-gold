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
cp .env.example .env.local   # مقدارها را تنظیم کنید
npm run db:up                # PostgreSQL با Docker
npm run db:migrate
npm run db:seed
npm run dev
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

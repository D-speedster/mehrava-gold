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

## استقرار روی سرور (production)

پیش‌نیاز سرور: Ubuntu 22.04+، Node.js 22، PostgreSQL 16+، nginx و certbot. فایل‌های آماده در پوشه‌ی `deploy/` هستند.

**راه‌اندازی اول (یک بار):**

```bash
sudo adduser --system --group --home /srv/mehrava mehrava
sudo -u postgres psql -c "CREATE ROLE mehrava LOGIN PASSWORD '<رمز قوی>';" -c "CREATE DATABASE mehrava OWNER mehrava;"
sudo mkdir -p /var/lib/mehrava/uploads /var/backups/mehrava && sudo chown mehrava: /var/lib/mehrava/uploads /var/backups/mehrava

sudo -u mehrava git clone https://github.com/D-speedster/mehrava-gold.git /srv/mehrava
cd /srv/mehrava && sudo -u mehrava cp .env.example .env    # SITE_URL، DATABASE_URL، UPLOAD_DIR=/var/lib/mehrava/uploads و توکن نرخ را پر کنید
sudo -u mehrava npm ci && sudo -u mehrava npx prisma migrate deploy
sudo -u mehrava npm run db:seed                             # فقط روی دیتابیس خالی
sudo -u mehrava npm run admin:create                         # حساب مدیر
sudo -u mehrava npm run build

sudo cp deploy/mehrava.service /etc/systemd/system/ && sudo systemctl daemon-reload && sudo systemctl enable --now mehrava
sudo cp deploy/nginx.conf /etc/nginx/sites-available/mehrava && sudo ln -s /etc/nginx/sites-available/mehrava /etc/nginx/sites-enabled/
sudo certbot --nginx -d mehrava-gold.ir -d www.mehrava-gold.ir && sudo systemctl reload nginx
```

کاربر `mehrava` باید بتواند سرویس را بدون رمز ری‌استارت کند (`sudo visudo -f /etc/sudoers.d/mehrava`):
`mehrava ALL=NOPASSWD: /usr/bin/systemctl restart mehrava`

**به‌روزرسانی سایت:** `sudo -u mehrava bash /srv/mehrava/deploy/deploy.sh` — کد را می‌گیرد، migrationها را اعمال، build و ری‌استارت می‌کند و سلامت سایت را از `/api/health` می‌سنجد.

**پشتیبان‌گیری:** `deploy/backup.sh` را با cron هر شب اجرا کنید (دیتابیس + تصاویر، ۱۴ روز نگه‌داری) و پوشه‌ی پشتیبان را مرتب به جای دیگری منتقل کنید.

**لاگ‌ها:** `journalctl -u mehrava -f`

## دستورها

| دستور | کار |
|---|---|
| `npm run dev` | اجرای محیط توسعه |
| `npm run build` | ساخت نسخه‌ی production |
| `npm test` | اجرای تست‌ها |
| `npm run db:deploy` | اعمال migrationها روی سرور |
| `npm run db:studio` | مشاهده‌ی دیتابیس |

## ساختار

```
prisma/        اسکیمای دیتابیس و seed
public/        تصاویر و فونت‌ها
deploy/        nginx، سرویس systemd، اسکریپت استقرار و پشتیبان‌گیری
scripts/       اسکریپت اجرای سریع و ساخت حساب مدیر
src/app/       صفحه‌ها و API
src/components/
src/server/    کاتالوگ، موتور قیمت‌گذاری و نرخ‌ها
tests/
```

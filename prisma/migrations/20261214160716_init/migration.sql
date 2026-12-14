-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PricingMode" AS ENUM ('STANDARD', 'JEWELRY', 'COIN');

-- CreateEnum
CREATE TYPE "WageType" AS ENUM ('NONE', 'PERCENT', 'FIXED', 'COMBINED');

-- CreateEnum
CREATE TYPE "WageFixedBasis" AS ENUM ('PER_PIECE', 'PER_GRAM');

-- CreateEnum
CREATE TYPE "ProfitBase" AS ENUM ('SUBTOTAL', 'GOLD_VALUE');

-- CreateEnum
CREATE TYPE "CoinType" AS ENUM ('EMAMI_FULL', 'BAHAR_FULL', 'HALF', 'QUARTER');

-- CreateEnum
CREATE TYPE "AdjustmentType" AS ENUM ('NONE', 'FIXED', 'PERCENT', 'COMBINED');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'OPERATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'RESERVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "UsedGoldStatus" AS ENUM ('NEW', 'REVIEWING', 'NEED_INFO', 'PENDING_OFFER', 'OFFER_SENT', 'ACCEPTED', 'REJECTED', 'PENDING_DELIVERY', 'FINAL_EVAL', 'PENDING_PAYMENT', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'READY', 'COMPLETED', 'CANCELLED', 'FAILED', 'REFUNDED');

-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" SERIAL NOT NULL,
    "sku" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "legacySlug" TEXT,
    "title" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "status" "ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "categoryId" INTEGER,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isNew" BOOLEAN NOT NULL DEFAULT false,
    "stockQuantity" INTEGER,
    "inStock" BOOLEAN NOT NULL DEFAULT true,
    "weightText" TEXT,
    "approxWeightMin" DECIMAL(10,3),
    "approxWeightMax" DECIMAL(10,3),
    "sourceCaption" TEXT,
    "pricingMode" "PricingMode" NOT NULL DEFAULT 'JEWELRY',
    "fixedPrice" BIGINT,
    "weightGrams" DECIMAL(10,3),
    "carat" INTEGER NOT NULL DEFAULT 18,
    "wageType" "WageType",
    "wagePercent" DECIMAL(6,3),
    "wageFixed" BIGINT,
    "wageFixedBasis" "WageFixedBasis" NOT NULL DEFAULT 'PER_PIECE',
    "overhead" BIGINT,
    "profitBase" "ProfitBase",
    "profitPercent" DECIMAL(6,3),
    "profitFixed" BIGINT,
    "coinType" "CoinType",
    "coinAdjType" "AdjustmentType" NOT NULL DEFAULT 'NONE',
    "coinAdjFixed" BIGINT,
    "coinAdjPercent" DECIMAL(6,3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductImage" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductAttribute" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "ProductAttribute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "rateMode" TEXT NOT NULL DEFAULT 'manual',
    "rateProvider" TEXT NOT NULL DEFAULT 'oneapi',
    "providerUnit" TEXT NOT NULL DEFAULT 'unknown',
    "fetchIntervalMin" INTEGER NOT NULL DEFAULT 30,
    "maxRateAgeMin" INTEGER NOT NULL DEFAULT 120,
    "cartPriceTtlMin" INTEGER NOT NULL DEFAULT 15,
    "headerRateEnabled" BOOLEAN NOT NULL DEFAULT true,
    "buyEnabled" BOOLEAN NOT NULL DEFAULT false,
    "coinBuyEnabled" BOOLEAN NOT NULL DEFAULT false,
    "showPriceDetail" BOOLEAN NOT NULL DEFAULT false,
    "defaultWageType" "WageType" NOT NULL DEFAULT 'PERCENT',
    "defaultWagePercent" DECIMAL(6,3) NOT NULL DEFAULT 7,
    "defaultWageFixed" BIGINT NOT NULL DEFAULT 0,
    "defaultOverhead" BIGINT NOT NULL DEFAULT 0,
    "defaultProfitBase" "ProfitBase" NOT NULL DEFAULT 'SUBTOTAL',
    "defaultProfitPct" DECIMAL(6,3) NOT NULL DEFAULT 0,
    "defaultProfitFixed" BIGINT NOT NULL DEFAULT 0,
    "roundTo" INTEGER NOT NULL DEFAULT 1000,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoreSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GoldRate" (
    "id" SERIAL NOT NULL,
    "provider" TEXT NOT NULL,
    "rate" BIGINT NOT NULL,
    "changePct" DOUBLE PRECISION,
    "sourceTime" TIMESTAMP(3),
    "sourceTimeVerified" BOOLEAN NOT NULL DEFAULT false,
    "isManual" BOOLEAN NOT NULL DEFAULT false,
    "setByUserId" INTEGER,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GoldRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoinRate" (
    "id" SERIAL NOT NULL,
    "coinType" "CoinType" NOT NULL,
    "provider" TEXT NOT NULL,
    "rate" BIGINT NOT NULL,
    "sourceTime" TIMESTAMP(3),
    "sourceTimeVerified" BOOLEAN NOT NULL DEFAULT false,
    "isManual" BOOLEAN NOT NULL DEFAULT false,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CoinRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateFetchLog" (
    "id" SERIAL NOT NULL,
    "provider" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "source" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RateFetchLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT,
    "fullName" TEXT,
    "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OtpCode" (
    "id" SERIAL NOT NULL,
    "mobile" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OtpCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WishlistItem" (
    "userId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WishlistItem_pkey" PRIMARY KEY ("userId","productId")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER,
    "userId" INTEGER,
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "message" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'product',
    "status" "InquiryStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsedGoldRequest" (
    "id" SERIAL NOT NULL,
    "trackingToken" TEXT NOT NULL,
    "userId" INTEGER,
    "status" "UsedGoldStatus" NOT NULL DEFAULT 'NEW',
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "city" TEXT,
    "jewelryType" TEXT NOT NULL,
    "purity" TEXT NOT NULL,
    "approxWeight" DECIMAL(10,3),
    "condition" TEXT,
    "hasStones" TEXT,
    "deliveryMethod" TEXT,
    "description" TEXT,
    "customerNotes" TEXT,
    "offerAmount" BIGINT,
    "offerNotes" TEXT,
    "offerSentAt" TIMESTAMP(3),
    "offerExpiresAt" TIMESTAMP(3),
    "customerResponse" TEXT,
    "respondedAt" TIMESTAMP(3),
    "finalWeight" DECIMAL(10,3),
    "finalPrice" BIGINT,
    "completedAt" TIMESTAMP(3),
    "submitIpHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UsedGoldRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsedGoldPhoto" (
    "id" SERIAL NOT NULL,
    "requestId" INTEGER NOT NULL,
    "path" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UsedGoldPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsedGoldEvent" (
    "id" SERIAL NOT NULL,
    "requestId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "fromStatus" "UsedGoldStatus",
    "toStatus" "UsedGoldStatus",
    "note" TEXT,
    "actorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UsedGoldEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cart" (
    "id" TEXT NOT NULL,
    "userId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartItem" (
    "id" SERIAL NOT NULL,
    "cartId" TEXT NOT NULL,
    "productId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "lockedPrice" BIGINT,
    "priceSnapshot" JSONB,
    "lockedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "needsConfirm" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" SERIAL NOT NULL,
    "number" TEXT NOT NULL,
    "userId" INTEGER,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "province" TEXT,
    "city" TEXT,
    "address" TEXT,
    "postalCode" TEXT,
    "notes" TEXT,
    "subtotal" BIGINT NOT NULL,
    "shippingTotal" BIGINT NOT NULL DEFAULT 0,
    "total" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "productId" INTEGER,
    "sku" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" BIGINT NOT NULL,
    "lineTotal" BIGINT NOT NULL,
    "priceSnapshot" JSONB,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "gateway" TEXT NOT NULL,
    "amountRial" BIGINT NOT NULL,
    "trackId" TEXT,
    "refNumber" TEXT,
    "status" TEXT NOT NULL,
    "raw" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_legacySlug_key" ON "Product"("legacySlug");

-- CreateIndex
CREATE INDEX "Product_status_categoryId_idx" ON "Product"("status", "categoryId");

-- CreateIndex
CREATE INDEX "ProductImage_productId_idx" ON "ProductImage"("productId");

-- CreateIndex
CREATE INDEX "ProductAttribute_productId_idx" ON "ProductAttribute"("productId");

-- CreateIndex
CREATE INDEX "ProductAttribute_name_value_idx" ON "ProductAttribute"("name", "value");

-- CreateIndex
CREATE INDEX "GoldRate_provider_fetchedAt_idx" ON "GoldRate"("provider", "fetchedAt");

-- CreateIndex
CREATE INDEX "CoinRate_coinType_fetchedAt_idx" ON "CoinRate"("coinType", "fetchedAt");

-- CreateIndex
CREATE UNIQUE INDEX "User_mobile_key" ON "User"("mobile");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "OtpCode_mobile_createdAt_idx" ON "OtpCode"("mobile", "createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_status_createdAt_idx" ON "Inquiry"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "UsedGoldRequest_trackingToken_key" ON "UsedGoldRequest"("trackingToken");

-- CreateIndex
CREATE INDEX "UsedGoldRequest_status_createdAt_idx" ON "UsedGoldRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "UsedGoldRequest_mobile_idx" ON "UsedGoldRequest"("mobile");

-- CreateIndex
CREATE INDEX "UsedGoldPhoto_requestId_idx" ON "UsedGoldPhoto"("requestId");

-- CreateIndex
CREATE INDEX "UsedGoldEvent_requestId_createdAt_idx" ON "UsedGoldEvent"("requestId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_cartId_productId_key" ON "CartItem"("cartId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_number_key" ON "Order"("number");

-- CreateIndex
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_trackId_key" ON "Payment"("trackId");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductAttribute" ADD CONSTRAINT "ProductAttribute_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsedGoldRequest" ADD CONSTRAINT "UsedGoldRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsedGoldPhoto" ADD CONSTRAINT "UsedGoldPhoto_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "UsedGoldRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsedGoldEvent" ADD CONSTRAINT "UsedGoldEvent_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "UsedGoldRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

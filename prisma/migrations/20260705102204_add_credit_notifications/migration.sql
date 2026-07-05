-- Create NotificationType enum
CREATE TYPE "NotificationType" AS ENUM (
  'WALLET_LIMIT_DAILY',
  'WALLET_LIMIT_MONTHLY',
  'WALLET_LOW_BALANCE',
  'CUSTOMER_CREDIT_LIMIT',
  'CUSTOMER_DAILY_LIMIT',
  'CUSTOMER_MONTHLY_LIMIT',
  'SYSTEM_ANNOUNCEMENT',
  'SUSPICIOUS_ACTIVITY'
);

-- Create CustomerPhone table
CREATE TABLE "CustomerPhone" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomerPhone_pkey" PRIMARY KEY ("id")
);

-- Create Notification table
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "linkUrl" TEXT,
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- Add new fields to Customer
ALTER TABLE "Customer" ADD COLUMN "balance" DECIMAL(15,2) NOT NULL DEFAULT 0;
ALTER TABLE "Customer" ADD COLUMN "creditLimit" DECIMAL(15,2) NOT NULL DEFAULT 0;
ALTER TABLE "Customer" ADD COLUMN "dailyLimit" DECIMAL(15,2) NOT NULL DEFAULT 0;
ALTER TABLE "Customer" ADD COLUMN "monthlyLimit" DECIMAL(15,2) NOT NULL DEFAULT 0;
ALTER TABLE "Customer" ADD COLUMN "dailyUsed" DECIMAL(15,2) NOT NULL DEFAULT 0;
ALTER TABLE "Customer" ADD COLUMN "monthlyUsed" DECIMAL(15,2) NOT NULL DEFAULT 0;
ALTER TABLE "Customer" ADD COLUMN "lastDailyReset" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Customer" ADD COLUMN "lastMonthlyReset" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill existing phone numbers into CustomerPhone
INSERT INTO "CustomerPhone" ("id", "tenantId", "customerId", "phone", "isPrimary", "createdAt")
SELECT gen_random_uuid()::text, "tenantId", "id", "phone", true, "createdAt"
FROM "Customer"
WHERE "phone" IS NOT NULL;

-- Drop old phone column and unique constraint
ALTER TABLE "Customer" DROP CONSTRAINT IF EXISTS "Customer_tenantId_phone_key";
ALTER TABLE "Customer" DROP COLUMN "phone";

-- Add minBalance/maxBalance to Account
ALTER TABLE "Account" ADD COLUMN "minBalance" DECIMAL(15,2);
ALTER TABLE "Account" ADD COLUMN "maxBalance" DECIMAL(15,2);

-- Add foreign key constraints
ALTER TABLE "CustomerPhone" ADD CONSTRAINT "CustomerPhone_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CustomerPhone" ADD CONSTRAINT "CustomerPhone_tenantId_fkey"
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_tenantId_fkey"
    FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Create unique indexes
CREATE UNIQUE INDEX "CustomerPhone_tenantId_phone_key" ON "CustomerPhone"("tenantId", "phone");
CREATE INDEX "CustomerPhone_customerId_idx" ON "CustomerPhone"("customerId");
CREATE INDEX "Notification_tenantId_userId_isRead_idx" ON "Notification"("tenantId", "userId", "isRead");
CREATE INDEX "Notification_tenantId_createdAt_idx" ON "Notification"("tenantId", "createdAt");

-- CreateEnum
CREATE TYPE "DeliveryChoice" AS ENUM ('PICKUP', 'GROUND', 'FLIGHT_NANNY');

-- CreateEnum
CREATE TYPE "ContactMethod" AS ENUM ('CALL', 'TEXT', 'WHATSAPP', 'EMAIL');

-- AlterTable
ALTER TABLE "PuppyEnquiry" ADD COLUMN "addressLine1" TEXT,
ADD COLUMN "addressLine2" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "state" TEXT,
ADD COLUMN "preferredContact" "ContactMethod",
ADD COLUMN "deliveryMethod" "DeliveryChoice",
ADD COLUMN "paymentMethod" "DepositRail",
ADD COLUMN "isAdult" BOOLEAN NOT NULL DEFAULT false;

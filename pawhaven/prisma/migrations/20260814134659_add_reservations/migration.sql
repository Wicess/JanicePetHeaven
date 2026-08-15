-- CreateEnum
CREATE TYPE "DepositRail" AS ENUM ('BANK_TRANSFER', 'ZELLE', 'CHECK', 'CASH_ON_COLLECTION');

-- CreateEnum
CREATE TYPE "ReservationState" AS ENUM ('AWAITING_DETAILS', 'DETAILS_SENT', 'PROOF_SUBMITTED', 'DEPOSIT_PAID', 'BALANCE_PAID', 'REJECTED', 'CANCELLED', 'REFUNDED');

-- CreateTable
CREATE TABLE "Reservation" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "petId" TEXT NOT NULL,
    "enquiryId" TEXT,
    "buyerId" TEXT,
    "buyerName" TEXT NOT NULL,
    "buyerEmail" TEXT NOT NULL,
    "buyerPhone" TEXT,
    "state" "ReservationState" NOT NULL DEFAULT 'AWAITING_DETAILS',
    "puppyPriceCents" INTEGER NOT NULL,
    "depositCents" INTEGER NOT NULL,
    "deliveryCents" INTEGER NOT NULL DEFAULT 0,
    "rail" "DepositRail",
    "accountName" TEXT,
    "destination" TEXT,
    "instructions" TEXT,
    "detailsSentAt" TIMESTAMP(3),
    "paymentReference" TEXT,
    "proofSubmittedAt" TIMESTAMP(3),
    "depositPaidAt" TIMESTAMP(3),
    "refundDeadlineAt" TIMESTAMP(3),
    "balancePaidAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "cancelledAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "notes" TEXT,
    "confirmedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Reservation_reference_key" ON "Reservation"("reference");

-- CreateIndex
CREATE INDEX "Reservation_state_createdAt_idx" ON "Reservation"("state", "createdAt");

-- CreateIndex
CREATE INDEX "Reservation_petId_state_idx" ON "Reservation"("petId", "state");

-- CreateIndex
CREATE INDEX "Reservation_refundDeadlineAt_idx" ON "Reservation"("refundDeadlineAt");

-- CreateIndex
CREATE INDEX "Reservation_buyerEmail_idx" ON "Reservation"("buyerEmail");

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "PuppyEnquiry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reservation" ADD CONSTRAINT "Reservation_confirmedById_fkey" FOREIGN KEY ("confirmedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;


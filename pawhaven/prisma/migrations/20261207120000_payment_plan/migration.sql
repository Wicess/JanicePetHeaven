-- Buyers choose to pay in full or a 30% down payment.
CREATE TYPE "PaymentPlan" AS ENUM ('DEPOSIT', 'FULL');
ALTER TABLE "PuppyEnquiry" ADD COLUMN "paymentPlan" "PaymentPlan" NOT NULL DEFAULT 'DEPOSIT';
ALTER TABLE "Reservation" ADD COLUMN "paymentPlan" "PaymentPlan" NOT NULL DEFAULT 'DEPOSIT';

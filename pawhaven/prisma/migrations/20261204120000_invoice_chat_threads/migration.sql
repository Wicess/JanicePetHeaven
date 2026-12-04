-- Link enquiries and orders to the buyer's chat thread so invoices can be
-- posted into the conversation they can open. Nullable and additive.
ALTER TABLE "PuppyEnquiry" ADD COLUMN IF NOT EXISTS "chatThreadId" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "chatThreadId" TEXT;

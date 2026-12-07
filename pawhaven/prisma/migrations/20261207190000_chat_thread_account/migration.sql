-- Bind a chat thread to the buyer's account so a VERIFIED customer can reach
-- their conversation (and the invoice posted into it) from another device.
-- Additive and nullable; the SupportThread table is also created out-of-band
-- by prisma/sql/chat-tables.sql, so this guards with IF NOT EXISTS.
ALTER TABLE "SupportThread" ADD COLUMN IF NOT EXISTS "userId" TEXT;
CREATE INDEX IF NOT EXISTS "SupportThread_userId_idx" ON "SupportThread"("userId");

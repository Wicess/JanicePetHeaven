-- Live chat tables: SupportThread, SupportMessage, BlockedIp.
--
-- Generated offline with `prisma migrate diff` from prisma/schema.prisma and
-- made idempotent (IF NOT EXISTS everywhere, the foreign key guarded), so it is
-- safe to run more than once. It only CREATES; it never alters or drops an
-- existing table. Apply by hand (Neon SQL editor or psql) after owner sign-off,
-- and BEFORE deploying the chat code.

BEGIN;

CREATE TABLE IF NOT EXISTS "SupportThread" (
    "id" TEXT NOT NULL,
    "visitorId" TEXT,
    "userId" TEXT,
    "publicId" TEXT,
    "email" TEXT,
    "name" TEXT,
    "displayName" TEXT,
    "lastIp" TEXT,
    "isOpen" BOOLEAN NOT NULL DEFAULT true,
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastMessageText" TEXT,
    "lastSender" TEXT,
    "unreadForAdmin" INTEGER NOT NULL DEFAULT 0,
    "unreadForCustomer" INTEGER NOT NULL DEFAULT 0,
    "customerLastSeenAt" TIMESTAMP(3),
    "adminLastSeenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupportThread_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SupportMessage" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "fromCustomer" BOOLEAN NOT NULL,
    "authorName" TEXT,
    "body" TEXT NOT NULL,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "deliveredAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    "attachmentKey" TEXT,
    "attachmentType" TEXT,
    "attachmentName" TEXT,
    "editedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "BlockedIp" (
    "ip" TEXT NOT NULL,
    "reason" TEXT,
    "threadId" TEXT,
    "publicId" TEXT,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlockedIp_pkey" PRIMARY KEY ("ip")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SupportThread_publicId_key" ON "SupportThread"("publicId");
CREATE INDEX IF NOT EXISTS "SupportThread_isOpen_lastMessageAt_idx" ON "SupportThread"("isOpen", "lastMessageAt");
CREATE INDEX IF NOT EXISTS "SupportThread_visitorId_idx" ON "SupportThread"("visitorId");
CREATE INDEX IF NOT EXISTS "SupportThread_userId_idx" ON "SupportThread"("userId");
CREATE INDEX IF NOT EXISTS "SupportThread_lastMessageAt_idx" ON "SupportThread"("lastMessageAt");
CREATE INDEX IF NOT EXISTS "SupportThread_email_idx" ON "SupportThread"("email");
CREATE INDEX IF NOT EXISTS "SupportMessage_threadId_createdAt_idx" ON "SupportMessage"("threadId", "createdAt");
CREATE INDEX IF NOT EXISTS "BlockedIp_createdAt_idx" ON "BlockedIp"("createdAt");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'SupportMessage_threadId_fkey'
    ) THEN
        ALTER TABLE "SupportMessage"
            ADD CONSTRAINT "SupportMessage_threadId_fkey"
            FOREIGN KEY ("threadId") REFERENCES "SupportThread"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

COMMIT;

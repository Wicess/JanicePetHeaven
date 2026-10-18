-- CreateTable
CREATE TABLE "KennelSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "legalName" TEXT,
    "usdaLicence" TEXT,
    "statePermit" TEXT,
    "phone" TEXT,
    "streetAddress" TEXT,
    "addressLocality" TEXT,
    "addressRegion" TEXT,
    "postalCode" TEXT,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KennelSettings_pkey" PRIMARY KEY ("id")
);

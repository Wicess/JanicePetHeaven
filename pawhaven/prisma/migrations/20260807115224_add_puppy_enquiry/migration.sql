-- CreateEnum
CREATE TYPE "EnquiryTimeline" AS ENUM ('ASAP', 'MONTHS_1_3', 'MONTHS_3_6', 'JUST_LOOKING');

-- CreateTable
CREATE TABLE "PuppyEnquiry" (
    "id" TEXT NOT NULL,
    "petId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "homeType" "HousingType" NOT NULL,
    "hoursAlone" INTEGER NOT NULL,
    "hasOtherPets" BOOLEAN NOT NULL DEFAULT false,
    "otherPetsDetail" TEXT,
    "hasChildren" BOOLEAN NOT NULL DEFAULT false,
    "childrenAges" TEXT,
    "ownedBreedBefore" BOOLEAN NOT NULL DEFAULT false,
    "timeline" "EnquiryTimeline" NOT NULL,
    "message" TEXT,
    "acknowledgedRealities" BOOLEAN NOT NULL DEFAULT false,
    "packEmailed" BOOLEAN NOT NULL DEFAULT false,
    "handled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PuppyEnquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PuppyEnquiry_handled_createdAt_idx" ON "PuppyEnquiry"("handled", "createdAt");

-- CreateIndex
CREATE INDEX "PuppyEnquiry_petId_createdAt_idx" ON "PuppyEnquiry"("petId", "createdAt");

-- CreateIndex
CREATE INDEX "PuppyEnquiry_email_idx" ON "PuppyEnquiry"("email");

-- AddForeignKey
ALTER TABLE "PuppyEnquiry" ADD CONSTRAINT "PuppyEnquiry_petId_fkey" FOREIGN KEY ("petId") REFERENCES "Pet"("id") ON DELETE CASCADE ON UPDATE CASCADE;


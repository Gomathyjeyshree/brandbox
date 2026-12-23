-- AlterTable
ALTER TABLE "HomeContent" ADD COLUMN     "brandingEyebrow" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "brandingHeading" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "brandingItems" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "brandingText" TEXT NOT NULL DEFAULT '';

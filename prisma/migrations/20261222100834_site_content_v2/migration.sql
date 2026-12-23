-- AlterTable
ALTER TABLE "AboutContent" ADD COLUMN     "mission" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "vision" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "whyHeading" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Enquiry" ADD COLUMN     "budget" TEXT,
ADD COLUMN     "eventDate" TEXT,
ADD COLUMN     "guests" TEXT;

-- AlterTable
ALTER TABLE "HomeContent" ADD COLUMN     "heroEyebrow" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "heroTags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "points" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "hours" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "timeLabel" TEXT,
    "venue" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT,
    "imagePublicId" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Event_slug_key" ON "Event"("slug");

-- CreateIndex
CREATE INDEX "Event_published_startsAt_idx" ON "Event"("published", "startsAt");

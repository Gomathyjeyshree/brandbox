-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "metaDescription" TEXT,
ADD COLUMN     "metaKeywords" TEXT,
ADD COLUMN     "metaTitle" TEXT;

-- CreateTable
CREATE TABLE "SeoSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "siteUrl" TEXT,
    "siteName" TEXT NOT NULL DEFAULT '',
    "shareImageUrl" TEXT,
    "shareImagePublicId" TEXT,
    "indexing" BOOLEAN NOT NULL DEFAULT true,
    "googleVerification" TEXT NOT NULL DEFAULT '',
    "bingVerification" TEXT NOT NULL DEFAULT '',
    "pages" JSONB NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeoSettings_pkey" PRIMARY KEY ("id")
);

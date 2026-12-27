-- CreateTable
CREATE TABLE `AdminUser` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(200) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `passwordHash` VARCHAR(100) NOT NULL,
    `role` ENUM('ADMIN', 'EDITOR') NOT NULL DEFAULT 'EDITOR',
    `lastLoginAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AdminUser_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiteSettings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `companyName` VARCHAR(191) NOT NULL,
    `tagline` VARCHAR(191) NOT NULL,
    `contactPerson` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `whatsapp` VARCHAR(191) NOT NULL,
    `email` VARCHAR(200) NULL,
    `address` VARCHAR(400) NOT NULL,
    `mapsUrl` TEXT NULL,
    `mapsEmbedUrl` TEXT NULL,
    `footerText` VARCHAR(400) NOT NULL,
    `hours` VARCHAR(191) NOT NULL DEFAULT '',
    `branchAddress` VARCHAR(400) NULL,
    `branchMapsUrl` TEXT NULL,
    `showPortfolio` BOOLEAN NOT NULL DEFAULT false,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SeoSettings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `siteUrl` VARCHAR(200) NULL,
    `siteName` VARCHAR(191) NOT NULL DEFAULT '',
    `shareImageUrl` TEXT NULL,
    `shareImagePublicId` VARCHAR(300) NULL,
    `indexing` BOOLEAN NOT NULL DEFAULT true,
    `googleVerification` VARCHAR(200) NOT NULL DEFAULT '',
    `bingVerification` VARCHAR(200) NOT NULL DEFAULT '',
    `pages` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SocialLink` (
    `id` VARCHAR(191) NOT NULL,
    `platform` VARCHAR(191) NOT NULL,
    `url` TEXT NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `settingsId` INTEGER NOT NULL DEFAULT 1,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `SocialLink_settingsId_order_idx`(`settingsId`, `order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HomeContent` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `heroEyebrow` VARCHAR(191) NOT NULL DEFAULT '',
    `heroTags` JSON NOT NULL,
    `heroHeading` VARCHAR(191) NOT NULL,
    `heroDescription` TEXT NOT NULL,
    `heroMediaUrl` TEXT NOT NULL,
    `heroMediaType` ENUM('IMAGE', 'VIDEO') NOT NULL DEFAULT 'VIDEO',
    `heroPosterUrl` TEXT NULL,
    `primaryCtaText` VARCHAR(191) NOT NULL,
    `primaryCtaHref` VARCHAR(300) NOT NULL,
    `secondaryCtaText` VARCHAR(191) NOT NULL,
    `secondaryCtaHref` VARCHAR(300) NOT NULL,
    `aboutHeading` VARCHAR(191) NOT NULL,
    `aboutText` TEXT NOT NULL,
    `stats` JSON NOT NULL,
    `formatsHeading` VARCHAR(191) NOT NULL DEFAULT '',
    `coreServices` JSON NOT NULL,
    `eventFormats` JSON NOT NULL,
    `featuredHeading` VARCHAR(191) NOT NULL,
    `storyIntro` VARCHAR(191) NOT NULL DEFAULT 'Every brand is a box of stories. We open it.',
    `whyHeading` VARCHAR(191) NOT NULL,
    `whyItems` JSON NOT NULL,
    `brandingEyebrow` VARCHAR(191) NOT NULL DEFAULT '',
    `brandingHeading` VARCHAR(191) NOT NULL DEFAULT '',
    `brandingText` VARCHAR(500) NOT NULL DEFAULT '',
    `brandingItems` JSON NOT NULL,
    `ctaHeading` VARCHAR(191) NOT NULL,
    `ctaText` VARCHAR(400) NOT NULL,
    `ctaButtonText` VARCHAR(191) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AboutContent` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `heading` VARCHAR(191) NOT NULL,
    `intro` TEXT NOT NULL,
    `body` TEXT NOT NULL,
    `imageUrl` TEXT NOT NULL,
    `secondImageUrl` TEXT NULL,
    `highlights` JSON NOT NULL,
    `processHeading` VARCHAR(191) NOT NULL,
    `processSteps` JSON NOT NULL,
    `mission` VARCHAR(400) NOT NULL DEFAULT '',
    `vision` VARCHAR(400) NOT NULL DEFAULT '',
    `whyHeading` VARCHAR(191) NOT NULL DEFAULT '',
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Service` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `shortDescription` VARCHAR(240) NOT NULL,
    `description` TEXT NOT NULL,
    `imageUrl` TEXT NOT NULL,
    `imagePublicId` VARCHAR(300) NULL,
    `videoUrl` TEXT NULL,
    `videoPublicId` VARCHAR(300) NULL,
    `category` ENUM('EVENTS', 'EXHIBITIONS', 'BTL', 'BRANDING') NOT NULL,
    `points` JSON NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Service_slug_key`(`slug`),
    INDEX `Service_published_order_idx`(`published`, `order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Project` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `category` ENUM('EVENTS', 'EXHIBITIONS', 'BTL', 'BRANDING') NOT NULL,
    `client` VARCHAR(191) NULL,
    `description` TEXT NOT NULL,
    `location` VARCHAR(191) NULL,
    `date` DATETIME(3) NULL,
    `featured` BOOLEAN NOT NULL DEFAULT false,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `order` INTEGER NOT NULL DEFAULT 0,
    `metaTitle` VARCHAR(191) NULL,
    `metaDescription` VARCHAR(320) NULL,
    `metaKeywords` VARCHAR(500) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Project_slug_key`(`slug`),
    INDEX `Project_published_category_order_idx`(`published`, `category`, `order`),
    INDEX `Project_published_featured_idx`(`published`, `featured`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ProjectImage` (
    `id` VARCHAR(191) NOT NULL,
    `projectId` VARCHAR(191) NOT NULL,
    `url` TEXT NOT NULL,
    `publicId` VARCHAR(300) NULL,
    `kind` ENUM('IMAGE', 'VIDEO') NOT NULL DEFAULT 'IMAGE',
    `alt` VARCHAR(200) NOT NULL DEFAULT '',
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `bytes` INTEGER NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ProjectImage_projectId_order_idx`(`projectId`, `order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Client` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `logoUrl` TEXT NOT NULL,
    `logoPublicId` VARCHAR(300) NULL,
    `website` VARCHAR(300) NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Client_published_order_idx`(`published`, `order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Enquiry` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `email` VARCHAR(200) NULL,
    `service` VARCHAR(191) NULL,
    `eventDate` VARCHAR(191) NULL,
    `guests` VARCHAR(191) NULL,
    `budget` VARCHAR(191) NULL,
    `message` TEXT NOT NULL,
    `status` ENUM('NEW', 'CONTACTED', 'COMPLETED') NOT NULL DEFAULT 'NEW',
    `ip` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Enquiry_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `Enquiry_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EnquiryHistory` (
    `id` VARCHAR(191) NOT NULL,
    `enquiryId` VARCHAR(191) NOT NULL,
    `fromStatus` ENUM('NEW', 'CONTACTED', 'COMPLETED') NULL,
    `toStatus` ENUM('NEW', 'CONTACTED', 'COMPLETED') NULL,
    `note` TEXT NULL,
    `actorId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `EnquiryHistory_enquiryId_createdAt_idx`(`enquiryId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Event` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `startsAt` DATETIME(3) NOT NULL,
    `timeLabel` VARCHAR(191) NULL,
    `venue` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `imageUrl` TEXT NULL,
    `imagePublicId` VARCHAR(300) NULL,
    `featured` BOOLEAN NOT NULL DEFAULT false,
    `published` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Event_slug_key`(`slug`),
    INDEX `Event_published_startsAt_idx`(`published`, `startsAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `SocialLink` ADD CONSTRAINT `SocialLink_settingsId_fkey` FOREIGN KEY (`settingsId`) REFERENCES `SiteSettings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProjectImage` ADD CONSTRAINT `ProjectImage_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EnquiryHistory` ADD CONSTRAINT `EnquiryHistory_enquiryId_fkey` FOREIGN KEY (`enquiryId`) REFERENCES `Enquiry`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EnquiryHistory` ADD CONSTRAINT `EnquiryHistory_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `AdminUser`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;


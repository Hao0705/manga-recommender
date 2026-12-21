-- AlterTable
ALTER TABLE `manga_ratings` ADD COLUMN `content` TEXT NULL,
    ALTER COLUMN `updated_at` DROP DEFAULT;

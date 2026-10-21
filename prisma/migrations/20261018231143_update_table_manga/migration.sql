/*
  Warnings:

  - You are about to drop the column `created_at` on the `manga` table. All the data in the column will be lost.
  - You are about to drop the column `title_english` on the `manga` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `manga` table. All the data in the column will be lost.
  - You are about to drop the column `volumes` on the `manga` table. All the data in the column will be lost.
  - Made the column `image_url` on table `manga` required. This step will fail if there are existing NULL values in that column.
  - Made the column `authors` on table `manga` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `manga` DROP COLUMN `created_at`,
    DROP COLUMN `title_english`,
    DROP COLUMN `updated_at`,
    DROP COLUMN `volumes`,
    ADD COLUMN `title_japanese` TEXT NULL,
    MODIFY `image_url` TEXT NOT NULL,
    MODIFY `authors` TEXT NOT NULL;

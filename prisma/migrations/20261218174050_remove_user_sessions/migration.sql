/*
  Warnings:

  - You are about to drop the column `session_id` on the `recommendation_runs` table. All the data in the column will be lost.
  - You are about to drop the column `session_id` on the `user_manga_interactions` table. All the data in the column will be lost.
  - You are about to drop the `user_sessions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `recommendation_runs` DROP FOREIGN KEY `recommendation_runs_session_id_fkey`;

-- DropForeignKey
ALTER TABLE `user_manga_interactions` DROP FOREIGN KEY `user_manga_interactions_session_id_fkey`;

-- DropForeignKey
ALTER TABLE `user_sessions` DROP FOREIGN KEY `user_sessions_user_id_fkey`;

-- DropIndex
DROP INDEX `recommendation_runs_session_id_idx` ON `recommendation_runs`;

-- DropIndex
DROP INDEX `user_manga_interactions_session_id_idx` ON `user_manga_interactions`;

-- AlterTable
ALTER TABLE `recommendation_runs` DROP COLUMN `session_id`;

-- AlterTable
ALTER TABLE `user_manga_interactions` DROP COLUMN `session_id`;

-- DropTable
DROP TABLE `user_sessions`;

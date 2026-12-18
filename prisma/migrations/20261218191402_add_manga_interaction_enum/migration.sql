/*
  Warnings:

  - You are about to alter the column `event_type` on the `user_manga_interactions` table. The data in that column could be lost. The data in that column will be cast from `VarChar(40)` to `Enum(EnumId(0))`.

*/
-- AlterTable
ALTER TABLE `user_manga_interactions` MODIFY `event_type` ENUM('view', 'favorite', 'unfavorite', 'rate', 'comment', 'delete_comment') NOT NULL;

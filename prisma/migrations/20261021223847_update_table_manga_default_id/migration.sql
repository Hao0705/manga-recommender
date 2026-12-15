
-- Bước 1: Gỡ tất cả khóa ngoại tham chiếu đến manga.mal_id

ALTER TABLE `manga_comments`
DROP FOREIGN KEY `manga_comments_manga_id_fkey`;

ALTER TABLE `manga_genres`
DROP FOREIGN KEY `manga_genres_manga_id_fkey`;

ALTER TABLE `manga_ratings`
DROP FOREIGN KEY `manga_ratings_manga_id_fkey`;

ALTER TABLE `manga_themes`
DROP FOREIGN KEY `manga_themes_manga_id_fkey`;

ALTER TABLE `recommendation_items`
DROP FOREIGN KEY `recommendation_items_manga_id_fkey`;

ALTER TABLE `user_favorites`
DROP FOREIGN KEY `user_favorites_manga_id_fkey`;

ALTER TABLE `user_manga_interactions`
DROP FOREIGN KEY `user_manga_interactions_manga_id_fkey`;


-- Bước 2: Thay đổi mal_id thành BIGINT AUTO_INCREMENT

ALTER TABLE `manga`
MODIFY `mal_id` BIGINT NOT NULL AUTO_INCREMENT;


-- Bước 3: Khôi phục các khóa ngoại

ALTER TABLE `manga_comments`
ADD CONSTRAINT `manga_comments_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `manga_genres`
ADD CONSTRAINT `manga_genres_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `manga_ratings`
ADD CONSTRAINT `manga_ratings_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `manga_themes`
ADD CONSTRAINT `manga_themes_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `recommendation_items`
ADD CONSTRAINT `recommendation_items_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `user_favorites`
ADD CONSTRAINT `user_favorites_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `user_manga_interactions`
ADD CONSTRAINT `user_manga_interactions_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

-- Bước 1: Gỡ tất cả khóa ngoại tham chiếu đến manga.mal_id

ALTER TABLE `manga_comments`
DROP FOREIGN KEY `manga_comments_manga_id_fkey`;

ALTER TABLE `manga_genres`
DROP FOREIGN KEY `manga_genres_manga_id_fkey`;

ALTER TABLE `manga_ratings`
DROP FOREIGN KEY `manga_ratings_manga_id_fkey`;

ALTER TABLE `manga_themes`
DROP FOREIGN KEY `manga_themes_manga_id_fkey`;

ALTER TABLE `recommendation_items`
DROP FOREIGN KEY `recommendation_items_manga_id_fkey`;

ALTER TABLE `user_favorites`
DROP FOREIGN KEY `user_favorites_manga_id_fkey`;

ALTER TABLE `user_manga_interactions`
DROP FOREIGN KEY `user_manga_interactions_manga_id_fkey`;


-- Bước 2: Thay đổi mal_id thành BIGINT AUTO_INCREMENT

ALTER TABLE `manga`
MODIFY `mal_id` BIGINT NOT NULL AUTO_INCREMENT;


-- Bước 3: Khôi phục các khóa ngoại

ALTER TABLE `manga_comments`
ADD CONSTRAINT `manga_comments_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `manga_genres`
ADD CONSTRAINT `manga_genres_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `manga_ratings`
ADD CONSTRAINT `manga_ratings_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `manga_themes`
ADD CONSTRAINT `manga_themes_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `recommendation_items`
ADD CONSTRAINT `recommendation_items_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `user_favorites`
ADD CONSTRAINT `user_favorites_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE `user_manga_interactions`
ADD CONSTRAINT `user_manga_interactions_manga_id_fkey`
FOREIGN KEY (`manga_id`)
REFERENCES `manga` (`mal_id`)
ON DELETE CASCADE
ON UPDATE CASCADE;

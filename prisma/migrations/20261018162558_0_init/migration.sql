-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `password_hash` TEXT NOT NULL,
    `display_name` VARCHAR(100) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_sessions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ended_at` DATETIME(3) NULL,
    `last_activity_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_sessions_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `manga` (
    `mal_id` BIGINT NOT NULL,
    `title` TEXT NOT NULL,
    `title_english` TEXT NULL,
    `type` VARCHAR(30) NULL,
    `chapters` INTEGER NULL,
    `volumes` INTEGER NULL,
    `status` VARCHAR(50) NULL,
    `publishing` BOOLEAN NULL,
    `published_from` DATE NULL,
    `published_to` DATE NULL,
    `score` DECIMAL(4, 2) NULL,
    `scored_by` BIGINT NULL,
    `rank` INTEGER NULL,
    `popularity` INTEGER NULL,
    `members` BIGINT NULL,
    `favorites` BIGINT NULL,
    `demographics` TEXT NULL,
    `synopsis` TEXT NULL,
    `image_url` TEXT NULL,
    `authors` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`mal_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `genres` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `genres_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `manga_genres` (
    `manga_id` BIGINT NOT NULL,
    `genre_id` BIGINT NOT NULL,

    INDEX `manga_genres_genre_id_idx`(`genre_id`),
    PRIMARY KEY (`manga_id`, `genre_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `themes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `themes_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `manga_themes` (
    `manga_id` BIGINT NOT NULL,
    `theme_id` BIGINT NOT NULL,

    INDEX `manga_themes_theme_id_idx`(`theme_id`),
    PRIMARY KEY (`manga_id`, `theme_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_genre_preferences` (
    `user_id` INTEGER NOT NULL,
    `genre_id` BIGINT NOT NULL,
    `preference_weight` DECIMAL(4, 3) NOT NULL DEFAULT 1.000,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_genre_preferences_genre_id_idx`(`genre_id`),
    PRIMARY KEY (`user_id`, `genre_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_manga_interactions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `manga_id` BIGINT NOT NULL,
    `session_id` INTEGER NULL,
    `event_type` VARCHAR(40) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `metadata` JSON NULL,

    INDEX `user_manga_interactions_user_id_idx`(`user_id`),
    INDEX `user_manga_interactions_manga_id_idx`(`manga_id`),
    INDEX `user_manga_interactions_session_id_idx`(`session_id`),
    INDEX `user_manga_interactions_user_id_event_type_created_at_idx`(`user_id`, `event_type`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_favorites` (
    `user_id` INTEGER NOT NULL,
    `manga_id` BIGINT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_favorites_manga_id_idx`(`manga_id`),
    PRIMARY KEY (`user_id`, `manga_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `manga_ratings` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `manga_id` BIGINT NOT NULL,
    `rating` SMALLINT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `manga_ratings_manga_id_idx`(`manga_id`),
    UNIQUE INDEX `manga_ratings_user_id_manga_id_key`(`user_id`, `manga_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `manga_comments` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `manga_id` BIGINT NOT NULL,
    `content` TEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,

    INDEX `manga_comments_user_id_idx`(`user_id`),
    INDEX `manga_comments_manga_id_created_at_idx`(`manga_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recommendation_runs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `session_id` INTEGER NULL,
    `trigger_type` VARCHAR(40) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `input_snapshot` JSON NOT NULL,

    INDEX `recommendation_runs_user_id_created_at_idx`(`user_id`, `created_at`),
    INDEX `recommendation_runs_session_id_idx`(`session_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recommendation_items` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `run_id` INTEGER NOT NULL,
    `manga_id` BIGINT NOT NULL,
    `position` INTEGER NOT NULL,
    `score` DECIMAL(10, 6) NOT NULL,
    `reason` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `recommendation_items_manga_id_idx`(`manga_id`),
    UNIQUE INDEX `recommendation_items_run_id_manga_id_key`(`run_id`, `manga_id`),
    UNIQUE INDEX `recommendation_items_run_id_position_key`(`run_id`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_sessions` ADD CONSTRAINT `user_sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_genres` ADD CONSTRAINT `manga_genres_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_genres` ADD CONSTRAINT `manga_genres_genre_id_fkey` FOREIGN KEY (`genre_id`) REFERENCES `genres`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_themes` ADD CONSTRAINT `manga_themes_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_themes` ADD CONSTRAINT `manga_themes_theme_id_fkey` FOREIGN KEY (`theme_id`) REFERENCES `themes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_genre_preferences` ADD CONSTRAINT `user_genre_preferences_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_genre_preferences` ADD CONSTRAINT `user_genre_preferences_genre_id_fkey` FOREIGN KEY (`genre_id`) REFERENCES `genres`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_manga_interactions` ADD CONSTRAINT `user_manga_interactions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_manga_interactions` ADD CONSTRAINT `user_manga_interactions_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_manga_interactions` ADD CONSTRAINT `user_manga_interactions_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `user_sessions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_favorites` ADD CONSTRAINT `user_favorites_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_favorites` ADD CONSTRAINT `user_favorites_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_ratings` ADD CONSTRAINT `manga_ratings_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_ratings` ADD CONSTRAINT `manga_ratings_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_comments` ADD CONSTRAINT `manga_comments_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `manga_comments` ADD CONSTRAINT `manga_comments_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_runs` ADD CONSTRAINT `recommendation_runs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_runs` ADD CONSTRAINT `recommendation_runs_session_id_fkey` FOREIGN KEY (`session_id`) REFERENCES `user_sessions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_items` ADD CONSTRAINT `recommendation_items_run_id_fkey` FOREIGN KEY (`run_id`) REFERENCES `recommendation_runs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recommendation_items` ADD CONSTRAINT `recommendation_items_manga_id_fkey` FOREIGN KEY (`manga_id`) REFERENCES `manga`(`mal_id`) ON DELETE CASCADE ON UPDATE CASCADE;

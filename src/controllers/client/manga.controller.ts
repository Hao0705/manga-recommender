import { NextFunction, Request, Response } from "express";
import * as mangaService from "src/services/manga.service";
import { prepareMangaDetailData, formatNumber } from "src/helpers/mangaDetail.helper";
import { getFavoriteListService } from "src/services/favorite.service";
import { getMangaCommentsService } from "src/services/mangaCommentService";
import { getMangaRatingsService } from "src/services/mangaRatingService";

const showClientMangaDetail = async (
    req: Request,
    res: Response
) => {
    try {
        const malId = req.params.malId;

        if (
            typeof malId !== "string" ||
            !/^\d+$/.test(malId)
        ) {
            return res.status(400).send("MAL ID không hợp lệ.");
        }
        // Lấy thông tin manga 
        const manga = await mangaService.getMangaById(
            BigInt(malId)
        );

        if (!manga) {
            return res.status(404).send("Không tìm thấy manga.");
        }
        // Lấy danh sách đánh giá
        const ratings = await getMangaRatingsService(manga.malId);

        // Lấy danh sách bình luận của manga
        const comments = await getMangaCommentsService(
            BigInt(malId)
        );

        // Kiểm tra xem người dùng đã đăng nhập và có yêu thích manga này không.
        let isFavorite = false;
        if (req.user) {
            isFavorite = await mangaService.checkUserFavorite(
                req.user.id,
                manga.malId
            );
        }

        const serializedManga = {
            ...manga,

            // Chuyển các kiểu dữ liệu không phù hợp cho việc render EJS.
            malId: manga.malId.toString(),
            score: manga.score?.toString() ?? null,
            scoredBy: manga.scoredBy?.toString() ?? null,
            members: manga.members?.toString() ?? null,
            favorites: manga.favorites?.toString() ?? null,

            // Danh sách tên thể loại.
            genres: manga.mangaGenres.map(
                (item) => item.genre.name
            ),

            // Danh sách tên chủ đề.
            themes: manga.mangaThemes.map(
                (item) => item.theme.name
            ),

            // Không cần truyền dữ liệu quan hệ thô sang EJS.
            mangaGenres: undefined,
            mangaThemes: undefined,
        };

        // Chuẩn bị dữ liệu hiển thị cho View
        const viewData = prepareMangaDetailData(serializedManga);

        // Render giao diện
        return res.render("client/manga/show.ejs", {
            title: serializedManga.title,
            currentPage: "Khám phá",

            ...viewData,

            manga: serializedManga,
            formatNumber,
            isFavorite,
            comments,
            ratings
        });
    } catch (error) {
        console.error("showClientMangaDetail error:", error);

        return res
            .status(500)
            .send("Không thể tải chi tiết manga.");
    }
};

const showMangaFavorites = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.id;

        // Lấy danh sách truyện yêu thích
        const favorites = await getFavoriteListService(userId);

        return res.render('client/favorites/show', {
            favorites,
            currentPage: 'Truyện yêu thích'
        });

    } catch (error) {
        next(error);
    }
};

export {
    showClientMangaDetail,
    showMangaFavorites
};
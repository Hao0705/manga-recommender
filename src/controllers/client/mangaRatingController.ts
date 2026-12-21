
import { Request, Response, NextFunction } from "express";
import { getMangaRatingsService, saveMangaRatingService } from "src/services/mangaRatingService";

// Lấy danh sách đánh giá
export const getMangaRatings = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const mangaId = req.params.mangaId;

        if (
            typeof mangaId !== "string" ||
            !/^[1-9]\d*$/.test(mangaId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Mã truyện không hợp lệ."
            });
        }

        const ratings = await getMangaRatingsService(BigInt(mangaId));

        return res.status(200).json({
            success: true,
            ratings: ratings.map((item) => ({
                id: item.id.toString(),
                rating: item.rating,
                content: item.content,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
                user: item.user
            }))
        });

    } catch (error) {
        next(error);
    }
};

// Thêm hoặc cập nhật đánh giá
export const saveMangaRating = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const mangaId = req.params.mangaId;
        const { rating, content } = req.body;

        if (
            typeof mangaId !== "string" ||
            !/^[1-9]\d*$/.test(mangaId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Mã truyện không hợp lệ."
            });
        }

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Điểm đánh giá phải từ 1 đến 5 sao."
            });
        }

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập nội dung nhận xét."
            });
        }

        if (content.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Nhận xét không được vượt quá 1000 ký tự."
            });
        }

        const user = req.user as Express.User & { id: number };

        const savedRating = await saveMangaRatingService({
            userId: user.id,
            mangaId: BigInt(mangaId),
            rating,
            content
        });

        return res.status(200).json({
            success: true,
            message: "Gửi đánh giá thành công.",
            rating: {
                id: savedRating.id.toString(),
                rating: savedRating.rating,
                content: savedRating.content,
                createdAt: savedRating.createdAt,
                updatedAt: savedRating.updatedAt,
                user: savedRating.user
            }
        });

    } catch (error) {
        next(error);
    }
};

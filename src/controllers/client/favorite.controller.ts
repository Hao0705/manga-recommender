import { Request, Response } from "express";
import { toggleFavoriteService } from "src/services/favorite.service";

export const toggleFavorite = async (
    req: Request,
    res: Response
) => {
    try {
        // Lấy ID người dùng từ Passport
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Vui lòng đăng nhập."
            });
        }

        // Lấy và kiểm tra ID truyện
        const mangaIdParam = req.params.mangaId;

        if (typeof mangaIdParam !== "string" || !/^[1-9]\d*$/.test(mangaIdParam)) {
            return res.status(400).json({
                success: false,
                message: "Mã truyện không hợp lệ."
            });
        }

        const mangaId = BigInt(mangaIdParam);

        // Gọi Service
        const result = await toggleFavoriteService(
            userId,
            mangaId
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy truyện."
            });
        }

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error("Toggle favorite error:", error);

        return res.status(500).json({
            success: false,
            message: "Đã xảy ra lỗi khi cập nhật yêu thích."
        });
    }
};

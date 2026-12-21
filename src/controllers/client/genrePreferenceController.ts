import { Request, Response, NextFunction } from "express";
import { getAllGenres, hasUserGenrePreferences, saveUserGenrePreferences } from "src/services/genrePreferenceService";
import { translateGenre } from "src/utils/genreTranslator";

// =========================
// HIỂN THỊ FORM SỞ THÍCH
// =========================
export const showGenrePreferenceForm = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.id;

        // Kiểm tra đã thiết lập sở thích chưa
        const hasPreferences = await hasUserGenrePreferences(userId);

        if (hasPreferences) {
            return res.redirect("/client");
        }

        // Lấy danh sách thể loại
        const genres = await getAllGenres();
        console.log("Dữ liệu genres:", genres);
        const translatedGenres = genres.map((genre) => ({
            ...genre,
            displayName: translateGenre(genre.name)
        }));
        console.log("Dữ liệu translatedGenres:", translatedGenres);
        return res.render("client/preferences/formPreference.ejs", {
            title: "Khám phá sở thích của bạn",
            currentPage: "",
            genres: translatedGenres
        });

    } catch (error) {
        next(error);
    }
};

// =========================
// LƯU SỞ THÍCH THỂ LOẠI
// =========================
export const saveGenrePreference = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const userId = req.user!.id;

        const { genreIds } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (
            !Array.isArray(genreIds) ||
            genreIds.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng chọn ít nhất một thể loại."
            });
        }

        // Kiểm tra ID hợp lệ và loại bỏ ID trùng
        if (
            !genreIds.every(
                (id: unknown) =>
                    typeof id === "string" &&
                    /^[1-9]\d*$/.test(id)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Dữ liệu thể loại không hợp lệ."
            });
        }

        const uniqueGenreIds = [...new Set(genreIds)];

        const parsedGenreIds = uniqueGenreIds.map(
            (id) => BigInt(id)
        );

        await saveUserGenrePreferences(
            userId,
            parsedGenreIds
        );

        return res.status(200).json({
            success: true,
            message: "Đã lưu sở thích của bạn thành công!",
            redirectUrl: "/client"
        });

    } catch (error) {

        if (
            error instanceof Error &&
            error.message === "GENRE_PREFERENCES_ALREADY_EXISTS"
        ) {
            return res.status(409).json({
                success: false,
                message: "Bạn đã thiết lập sở thích trước đó.",
                redirectUrl: "/client"
            });
        }

        if (
            error instanceof Error &&
            error.message === "INVALID_GENRE_IDS"
        ) {
            return res.status(400).json({
                success: false,
                message: "Một hoặc nhiều thể loại không tồn tại."
            });
        }

        next(error);
    }
};

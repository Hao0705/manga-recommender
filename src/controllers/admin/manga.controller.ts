import { NextFunction, Request, Response } from "express";
import * as mangaService from "src/services/manga.service";
import { validateMangaInput } from "src/validators/manga.validator";
import { prepareMangaDetailData, formatNumber } from "src/helpers/mangaDetail.helper";
import { getFavoriteListService } from "src/services/favorite.service";

// GET /admin/manga
// Hiển thị danh sách manga, tìm kiếm, lọc, phân trang và thống kê.
const showMangaList = async (
    req: Request,
    res: Response
) => {
    try {
        const search =
            typeof req.query.search === "string"
                ? req.query.search.trim()
                : "";

        const status =
            typeof req.query.status === "string"
                ? req.query.status.trim()
                : "";

        const type =
            typeof req.query.type === "string"
                ? req.query.type.trim()
                : "";

        const sort =
            typeof req.query.sort === "string"
                ? req.query.sort
                : "popularity";

        const pageInput = Number(req.query.page);
        const limitInput = Number(req.query.limit);

        const page =
            Number.isInteger(pageInput) && pageInput > 0
                ? pageInput
                : 1;

        const allowedLimits = [10, 20, 50, 100];

        const limit = allowedLimits.includes(limitInput)
            ? limitInput
            : 20;

        // Gọi service để lấy danh sách và thống kê.
        const result = await mangaService.getMangaListAdmin({
            search,
            status,
            type,
            sort,
            page,
            limit,
        });

        return res.render("admin/manga/show", {
            mangas: result.mangas,

            stats: result.stats,

            filters: {
                search,
                status,
                type,
                sort,
                limit,
            },

            pagination: {
                page,
                limit,
                total: result.total,
                totalPages: result.totalPages,
            },

            currentPage: "Quản lý truyện",
        });
    } catch (error) {
        console.error("showMangaList error:", error);

        return res
            .status(500)
            .send("Không thể tải danh sách manga.");
    }
};

// GET /admin/manga/:malId
// Hiển thị chi tiết một manga.

const showAdminMangaDetail = async (req: Request, res: Response) => {
    try {
        const malId = req.params.malId;

        if (
            typeof malId !== "string" ||
            !/^\d+$/.test(malId)
        ) {
            return res
                .status(400)
                .send("MAL ID không hợp lệ.");
        }

        const manga = await mangaService.getMangaById(
            BigInt(malId)
        );

        if (!manga) {
            return res
                .status(404)
                .send("Không tìm thấy manga.");
        }

        // Chuyển dữ liệu manga sang dạng an toàn cho EJS.
        const serializedManga = {
            ...manga,

            // Chuyển BigInt và Decimal sang string.
            malId: manga.malId.toString(),
            score: manga.score?.toString() ?? null,
            scoredBy: manga.scoredBy?.toString() ?? null,
            members: manga.members?.toString() ?? null,
            favorites: manga.favorites?.toString() ?? null,

            // Lấy tên các genre từ bảng genres.
            genres: manga.mangaGenres.map(
                (item) => item.genre.name
            ),

            // Lấy tên các theme từ bảng themes.
            themes: manga.mangaThemes.map(
                (item) => item.theme.name
            ),

            // Không cần truyền các quan hệ thô sang view.
            mangaGenres: undefined,
            mangaThemes: undefined,
        };

        return res.render("admin/manga/mangaDetail.ejs", {
            manga: serializedManga,
        });
    } catch (error) {
        console.error("showMangaDetail error:", error);

        return res
            .status(500)
            .send("Không thể tải chi tiết manga.");
    }
};


// GET /admin/manga/:malId/edit
// Hiển thị form chỉnh sửa manga
const showMangaForm = async (
    req: Request,
    res: Response
) => {
    const malId = req.params.malId;

    const isEdit =
        typeof malId === "string" && malId.length > 0;

    let manga = null;

    try {
        // Lấy toàn bộ lựa chọn Genre và Theme
        const [genres, themes] = await Promise.all([
            mangaService.getAllGenres(),
            mangaService.getAllThemes(),
        ]);

        if (isEdit) {
            if (!/^\d+$/.test(malId)) {
                return res
                    .status(400)
                    .send("MAL ID không hợp lệ.");
            }

            const existingManga =
                await mangaService.getMangaForEdit(
                    BigInt(malId)
                );

            if (!existingManga) {
                return res
                    .status(404)
                    .send("Không tìm thấy manga.");
            }

            manga = {
                ...existingManga,

                // Chuyển BigInt và Decimal thành chuỗi
                // để sử dụng an toàn trong EJS
                malId: existingManga.malId.toString(),
                score: existingManga.score?.toString() ?? "",
                scoredBy:
                    existingManga.scoredBy?.toString() ?? "",
                members:
                    existingManga.members?.toString() ?? "",
                favorites:
                    existingManga.favorites?.toString() ?? "",

                // Các ID Genre đang được chọn
                selectedGenreIds:
                    existingManga.mangaGenres.map(
                        (item) => item.genreId.toString()
                    ),

                // Các ID Theme đang được chọn
                selectedThemeIds:
                    existingManga.mangaThemes.map(
                        (item) => item.themeId.toString()
                    ),
            };
        }

        return res.render("admin/manga/mangaForm.ejs", {
            manga,
            isEdit,
            genres: genres.map((genre) => ({
                id: genre.id.toString(),
                name: genre.name,
            })),
            themes: themes.map((theme) => ({
                id: theme.id.toString(),
                name: theme.name,
            })),
            error: null,
        });
    } catch (error) {
        console.error("showMangaForm error:", error);

        return res
            .status(500)
            .send("Không thể tải biểu mẫu manga.");
    }
};

// GET /admin/manga/create
// Hiển thị form thêm manga mới.
const showCreateMangaForm = async (
    req: Request,
    res: Response
) => {
    try {
        const [genres, themes] = await Promise.all([
            mangaService.getAllGenres(),
            mangaService.getAllThemes(),
        ]);

        return res.render("admin/manga/mangaForm.ejs", {
            manga: null,
            isEdit: false,

            genres: genres.map((genre) => ({
                id: genre.id.toString(),
                name: genre.name,
            })),

            themes: themes.map((theme) => ({
                id: theme.id.toString(),
                name: theme.name,
            })),

            error:
                typeof req.query.error === "string"
                    ? req.query.error
                    : null,
        });
    } catch (error) {
        console.error("showCreateMangaForm error:", error);

        return res
            .status(500)
            .send("Không thể tải biểu mẫu thêm manga.");
    }
};

// POST /admin/manga
// Tạo manga mới.
const createManga = async (
    req: Request,
    res: Response
) => {
    // Bước 1: Kiểm tra và chuẩn hóa dữ liệu đầu vào.
    let data;

    try {
        data = validateMangaInput(req.body);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Dữ liệu manga không hợp lệ.";

        return res.status(400).send(message);
    }

    // Bước 2: Gọi service tạo manga trong database.
    try {
        await mangaService.createManga(data);

        return res.redirect("/admin/manga");
    } catch (error: any) {
        console.error("createManga error:", error);

        if (error?.code === "P2002") {
            return res
                .status(409)
                .send("Dữ liệu bị trùng với một bản ghi đã tồn tại.");
        }

        if (error?.code === "P2003") {
            return res
                .status(400)
                .send("Dữ liệu có quan hệ không hợp lệ.");
        }

        return res
            .status(500)
            .send("Không thể tạo manga.");
    }
};

// POST /admin/manga/:malId
// Cập nhật thông tin manga.
const updateManga = async (
    req: Request,
    res: Response
) => {
    const malId = req.params.malId;

    // Bước 1: Kiểm tra MAL ID.
    if (
        typeof malId !== "string" ||
        !/^\d+$/.test(malId)
    ) {
        return res
            .status(400)
            .send("MAL ID không hợp lệ.");
    }

    // Bước 2: Kiểm tra và chuẩn hóa dữ liệu form.
    let data;

    try {
        data = validateMangaInput(req.body);
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Dữ liệu manga không hợp lệ.";

        return res.status(400).send(message);
    }

    // Bước 3: Gọi service cập nhật database.
    try {
        await mangaService.updateManga(
            BigInt(malId),
            data
        );

        return res.redirect(`/admin/manga/${malId}`);
    } catch (error: any) {
        console.error("updateManga error:", error);

        if (error?.code === "P2025") {
            return res
                .status(404)
                .send("Không tìm thấy manga.");
        }

        if (error?.code === "P2003") {
            return res
                .status(400)
                .send("Dữ liệu có quan hệ không hợp lệ.");
        }

        return res
            .status(500)
            .send("Không thể cập nhật manga.");
    }
};

// DELETE /admin/manga/:malId
// Xóa manga và trả kết quả dạng JSON.
const deleteManga = async (
    req: Request,
    res: Response
) => {
    const malId = req.params.malId;

    // Bước 1: Kiểm tra MAL ID.
    if (
        typeof malId !== "string" ||
        !/^\d+$/.test(malId)
    ) {
        return res.status(400).json({
            success: false,
            message: "MAL ID không hợp lệ.",
        });
    }

    // Bước 2: Gọi service xóa manga.
    try {
        await mangaService.deleteManga(BigInt(malId));

        return res.json({
            success: true,
            message: "Đã xóa manga thành công.",
        });
    } catch (error: any) {
        console.error("deleteManga error:", error);

        if (error?.code === "P2025") {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy manga.",
            });
        }

        if (error?.code === "P2003") {
            return res.status(409).json({
                success: false,
                message:
                    "Manga đang có dữ liệu liên quan. Hãy xử lý quan hệ trước khi xóa.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Không thể xóa manga.",
        });
    }
};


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

        const manga = await mangaService.getMangaById(
            BigInt(malId)
        );

        if (!manga) {
            return res.status(404).send("Không tìm thấy manga.");
        }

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
    showMangaList,
    showAdminMangaDetail,
    showClientMangaDetail,
    showMangaForm,
    createManga,
    updateManga,
    deleteManga,
    showCreateMangaForm,
    showMangaFavorites,
};


import { Request, Response, NextFunction } from "express";
import { getMangaListAdmin, getMangaListUser, getFavoriteMangaIdsService } from "src/services/manga.service";
import { getUserProfile } from "src/services/profileService";
import { translateGenre, } from "src/utils/genreTranslator";
import { formatDate } from "src/utils/formatDate";

const showDashboard = async (req: Request, res: Response) => {
    try {
        const mangas = await getMangaListAdmin({
            search: "",
            status: "",
            type: "",
            sort: "popularity",
            page: 1,
            limit: 10,
        });
        const userId = req.user?.id;

        const favoriteMangaIds = userId
            ? await getFavoriteMangaIdsService(userId)
            : [];
        res.render('client/dashboard/show', {
            title: 'Dashboard',
            mangas: mangas.mangas,
            currentPage: 'Trang chủ',
            favoriteMangaIds,
        });
    } catch (error) {
        console.error("showDashboard error:", error);
        res.status(500).send("Không thể tải dashboard.");
    }
};

const showMangaExplore = async (req: Request, res: Response) => {
    try {
        const search = String(req.query.search ?? "");
        const status = String(req.query.status ?? "");
        const type = String(req.query.type ?? "");
        const sort = String(req.query.sort ?? "popularity");
        const chapters = String(req.query.chapters ?? "");

        // Accept genre=Action and genre=Action&genre=Fantasy
        const genreQuery = req.query.genre;

        const selectedGenres = (
            Array.isArray(genreQuery) ? genreQuery : [genreQuery]
        )
            .filter((value): value is string => typeof value === "string")
            .filter(Boolean);

        const parsedPage = Number.parseInt(
            String(req.query.page ?? "1"),
            10
        );

        const page = Number.isFinite(parsedPage) && parsedPage > 0
            ? parsedPage
            : 1;

        const result = await getMangaListUser({
            search,
            status,
            type,
            sort,
            chapters,
            genres: selectedGenres,
            page,
            limit: 15,
        });

        const userId = req.user?.id;

        const favoriteMangaIds = userId
            ? await getFavoriteMangaIdsService(userId)
            : [];

        res.render("client/explore/show", {
            title: "Khám phá truyện",
            currentPage: "Khám phá",
            queryPage: String(page),
            search,
            selectedStatus: status,
            selectedType: type,
            selectedSort: sort,
            selectedChapters: chapters,
            selectedGenres,
            mangas: result.mangas,
            total: result.total,
            totalPages: result.totalPages,
            currentResultPage: result.page,
            favoriteMangaIds,
        });
    } catch (error) {
        console.error("showExplore error:", error);
        res.status(500).send("Không thể tải danh sách truyện.");
    }
};

const showProfilePage = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // Lấy ID người dùng đang đăng nhập
        const userId = req.user!.id;

        // Lấy thông tin hồ sơ từ Database
        const userProfile = await getUserProfile(userId);

        // Kiểm tra người dùng có tồn tại không
        if (!userProfile) {
            return res.status(404).render("errors/404", {
                title: "Không tìm thấy người dùng"
            });
        }

        // Lấy tên thể loại và dịch sang tiếng Việt
        const favoriteGenres = userProfile.genrePreferences.map(
            (preference) => translateGenre(preference.genre.name)
        );

        // Lấy chữ cái đầu tiên làm Avatar
        const avatarLetter = (
            userProfile.displayName ||
            userProfile.username ||
            "U"
        ).charAt(0).toUpperCase();

        // Chuẩn bị dữ liệu cho View
        return res.render("client/profile/show", {
            title: "Trang cá nhân",
            currentPage: "Trang cá nhân",

            profile: {
                username: userProfile.username,
                email: userProfile.email,
                displayName: userProfile.displayName,
                createdAt: formatDate(userProfile.createdAt),
                avatarLetter,
                favoriteGenres
            }
        });

    } catch (error) {
        return next(error);
    }
};

export { showDashboard, showMangaExplore, showProfilePage };

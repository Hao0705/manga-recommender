import { Request, Response } from "express";
import { getMangaListAdmin, getMangaListUser, getFavoriteMangaIdsService } from "src/services/manga.service";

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
const showProfilePage = (req: Request, res: Response) => {
    res.render("client/profile/show", {
        title: "Trang cá nhân",
        currentPage: "Trang cá nhân",
    });
}

export { showDashboard, showMangaExplore, showProfilePage };

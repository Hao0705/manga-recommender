import express, { Express } from "express";
import { getDashboardPage, getAdminUserPage, getAdminCommentPage, getAdminReportPage } from "src/controllers/admin/dashboard.controller";
import { getAdminUserById, updateAdminUser, toggleAdminUserStatus, createAdminUser } from "src/controllers/admin/user.controller";
import { showMangaList, showAdminMangaDetail, showMangaForm, createManga, updateManga, deleteManga, showCreateMangaForm, showClientMangaDetail, showMangaFavorites } from "src/controllers/admin/manga.controller";
import { showDashboard, showMangaExplore } from "src/controllers/client/dashboard.controller";
import { showMangaRanking } from "src/controllers/client/manga.ranking.controller";
import { showLoginRegisterPage, register, login, logout } from "src/controllers/client/auth.controller";
import { requireAuth, requireAuthApi } from "src/middleware/auth.middleware";
import { showProfilePage } from "src/controllers/client/dashboard.controller";
import { toggleFavorite } from "src/controllers/client/favorite.controller";
import { createInteraction } from "src/controllers/client/interaction.controller";

const router = express.Router();

const webRoutes = (app: Express) => {
    // admin routes
    // Routes admin user
    router.get('/admin', getDashboardPage);
    router.get('/admin/users', getAdminUserPage);
    router.get('/admin/comments', getAdminCommentPage);
    router.get('/admin/reports', getAdminReportPage);
    router.get("/admin/api/users/:id", getAdminUserById);
    router.patch("/admin/api/users/:id", updateAdminUser);
    router.patch("/admin/api/users/:id/status", toggleAdminUserStatus);
    router.post("/admin/api/users", createAdminUser);


    // Routes admin manga

    router.get("/admin/manga", showMangaList);
    router.get("/admin/manga/create", showCreateMangaForm);
    router.post("/admin/manga", createManga);
    router.get("/admin/manga/:malId/edit", showMangaForm);
    router.post("/admin/manga/:malId", updateManga);
    router.delete("/admin/manga/:malId", deleteManga);
    router.get("/admin/manga/:malId", showAdminMangaDetail);

    //client routes
    router.get("/", showDashboard);
    router.get("/client", requireAuth, showDashboard);
    router.get("/client/explore", showMangaExplore);
    router.get("/client/manga/:malId", showClientMangaDetail);
    router.get("/client/ranking", showMangaRanking);
    router.get("/client/profile", requireAuth, showProfilePage);
    router.post("/client/favorites/:mangaId/toggle", requireAuthApi, toggleFavorite);
    router.get("/client/favorites/", requireAuthApi, showMangaFavorites);
    router.post("/client/manga/:mangaId/interaction", requireAuthApi, createInteraction);

    // auth routes
    router.get("/auth", showLoginRegisterPage);
    router.post("/register", register);
    router.post("/login", login);
    router.post("/logout", logout);

    app.use("/", router);
};

export default webRoutes;

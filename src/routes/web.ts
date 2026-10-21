import express, { Express } from "express";
import { getDashboardPage, getAdminUserPage, getAdminCommentPage, getAdminReportPage } from "src/controllers/admin/dashboard.controller";
import { getAdminUserById, updateAdminUser, toggleAdminUserStatus, createAdminUser } from "src/controllers/admin/user.controller";
import { showMangaList, showMangaDetail, showMangaForm, createManga, updateManga, deleteManga } from "src/controllers/admin/manga.controller";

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
    router.get('/admin/manga', showMangaList);
    router.get("/admin/manga/:malId", showMangaDetail);
    router.get("/admin/manga/new", (req, res) => {
        return showMangaForm(req, res);
    });
    router.post("/admin/manga", createManga);
    router.get("/admin/manga/:malId/edit", showMangaForm);
    router.post("/admin//manga/:malId", updateManga);
    router.delete("admin/manga/:malId", deleteManga);

    app.use("/", router);
};

export default webRoutes;

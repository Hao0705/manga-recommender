import { Request, Response } from "express";
import prisma from "src/config/prisma";

// GET /admin/manga
const showMangaList = async (req: Request, res: Response) => {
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

        // Build WHERE condition
        const where: any = {};

        if (search) {
            const conditions: any[] = [
                {
                    title: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
            ];

            if (/^\d+$/.test(search)) {
                conditions.push({
                    malId: BigInt(search),
                });
            }

            where.OR = conditions;
        }

        if (status) {
            where.status = status;
        }

        if (type) {
            where.type = type;
        }

        // Only allow predefined sorting fields
        const sortOptions: Record<string, any> = {
            popularity: { popularity: "asc" },
            score: { score: "desc" },
            title: { title: "asc" },
            newest: { publishedFrom: "desc" },
            rank: { rank: "asc" },
        };

        const orderBy =
            sortOptions[sort] ?? sortOptions.popularity;

        const skip = (page - 1) * limit;

        const [
            mangas,
            total,
            totalMangas,
            completedMangas,
            publishingMangas,
            unratedMangas,
        ] = await Promise.all([
            prisma.manga.findMany({
                where,
                orderBy,
                skip,
                take: limit,
                select: {
                    malId: true,
                    title: true,
                    type: true,
                    chapters: true,
                    status: true,
                    score: true,
                    rank: true,
                    popularity: true,
                    imageUrl: true,
                    authors: true,
                },
            }),

            prisma.manga.count({ where }),

            prisma.manga.count(),

            prisma.manga.count({
                where: { status: "Finished" },
            }),

            prisma.manga.count({
                where: { status: "Publishing" },
            }),

            prisma.manga.count({
                where: {
                    OR: [
                        { score: null },
                        { score: 0 },
                    ],
                },
            }),
        ]);

        const totalPages = Math.ceil(total / limit);

        // Convert BigInt and Decimal before passing to EJS
        const serializedMangas = mangas.map((manga) => ({
            ...manga,
            malId: manga.malId.toString(),
            score: manga.score?.toString() ?? null,
        }));

        res.render("admin/manga/show", {
            mangas: serializedMangas,
            stats: {
                totalMangas,
                completedMangas,
                publishingMangas,
                unratedMangas,
            },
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
                total,
                totalPages,
            },
            currentPage: "Quản lý truyện"
        });
    } catch (error) {
        console.error("showMangaList error:", error);
        res.status(500).send("Không thể tải danh sách manga.");
    }
};

const showMangaDetail = async (req: Request, res: Response) => {
    try {
        const malId = req.params.malId;

        if (
            typeof malId !== "string" ||
            !/^\d+$/.test(malId)
        ) {
            return res.status(400).send("MAL ID không hợp lệ.");
        }

        const manga = await prisma.manga.findUnique({
            where: {
                malId: BigInt(malId),
            },
            include: {
                mangaGenres: true,
                mangaThemes: true,
            },
        });

        if (!manga) {
            return res.status(404).send("Không tìm thấy manga.");
        }

        const serializedManga = {
            ...manga,
            malId: manga.malId.toString(),
            score: manga.score?.toString() ?? null,
            scoredBy: manga.scoredBy?.toString() ?? null,
            members: manga.members?.toString() ?? null,
            favorites: manga.favorites?.toString() ?? null,
        };

        return res.render("admin/manga/mangaDetail.ejs", {
            manga: serializedManga,
        });
    } catch (error) {
        console.error("showMangaDetail error:", error);
        return res.status(500).send("Không thể tải chi tiết manga.");
    }
};

const showMangaForm = async (req: Request, res: Response) => {
    const malId = req.params.malId;
    const isEdit = typeof malId === "string" && malId.length > 0;

    let manga = null;

    try {
        if (isEdit) {
            if (!/^\d+$/.test(malId)) {
                return res.status(400).send("MAL ID không hợp lệ.");
            }

            manga = await prisma.manga.findUnique({
                where: {
                    malId: BigInt(malId),
                },
            });

            if (!manga) {
                return res.status(404).send("Không tìm thấy manga.");
            }

            manga = {
                ...manga,
                malId: manga.malId.toString(),
                score: manga.score?.toString() ?? "",
                scoredBy: manga.scoredBy?.toString() ?? "",
                members: manga.members?.toString() ?? "",
                favorites: manga.favorites?.toString() ?? "",
            };
        }

        return res.render("admin/manga/mangaForm.ejs", {
            manga,
            isEdit,
            error: null,
        });
    } catch (error) {
        console.error("showMangaForm error:", error);
        return res.status(500).send("Không thể tải biểu mẫu manga.");
    }
};

const optionalInteger = (
    value: unknown,
    fieldName: string,
    min = 0
): number | null => {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const parsed = Number(value);

    if (
        !Number.isSafeInteger(parsed) ||
        parsed < min
    ) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    return parsed;
};

const optionalBigInt = (
    value: unknown,
    fieldName: string
): bigint | null => {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const raw = String(value);

    if (!/^\d+$/.test(raw)) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    return BigInt(raw);
};

const optionalDate = (value: unknown, fieldName: string): Date | null => {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const raw = String(value);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    const date = new Date(`${raw}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== raw
    ) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    return date;
};

const optionalText = (value: unknown): string | null => {
    if (value === undefined || value === null) {
        return null;
    }

    const result = String(value).trim();
    return result === "" ? null : result;
};

const createManga = async (req: Request, res: Response) => {
    try {
        const {
            malId,
            title,
            titleJapanese,
            type,
            chapters,
            status,
            publishedFrom,
            publishedTo,
            score,
            rank,
            popularity,
            scoredBy,
            members,
            favorites,
            demographics,
            synopsis,
            imageUrl,
            authors,
        } = req.body;

        if (
            typeof malId !== "string" ||
            !/^\d+$/.test(malId) ||
            BigInt(malId) <= 0n
        ) {
            return res.status(400).send("MAL ID không hợp lệ.");
        }

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof authors !== "string" ||
            !authors.trim() ||
            typeof imageUrl !== "string" ||
            !imageUrl.trim()
        ) {
            return res.status(400).send(
                "Title, authors và image URL là bắt buộc."
            );
        }

        if (!/^https?:\/\/\S+$/i.test(imageUrl.trim())) {
            return res.status(400).send("Image URL không hợp lệ.");
        }

        const parsedScore =
            score === "" || score == null ? null : Number(score);

        if (
            parsedScore !== null &&
            (!Number.isFinite(parsedScore) ||
                parsedScore < 0 ||
                parsedScore > 10)
        ) {
            return res.status(400).send("Score phải nằm trong khoảng 0–10.");
        }

        const from = optionalDate(publishedFrom, "Published from");
        const to = optionalDate(publishedTo, "Published to");

        if (from && to && from > to) {
            return res.status(400).send(
                "Published from không thể sau Published to."
            );
        }

        await prisma.manga.create({
            data: {
                malId: BigInt(malId),
                title: title.trim(),
                titleJapanese: optionalText(titleJapanese),
                type: optionalText(type),
                chapters: optionalInteger(chapters, "Chapters"),
                status: optionalText(status),
                publishedFrom: from,
                publishedTo: to,
                score: parsedScore,
                rank: optionalInteger(rank, "Rank", 1),
                popularity: optionalInteger(popularity, "Popularity", 1),
                scoredBy: optionalBigInt(scoredBy, "Scored by"),
                members: optionalBigInt(members, "Members"),
                favorites: optionalBigInt(favorites, "Favorites"),
                demographics: optionalText(demographics),
                synopsis: optionalText(synopsis),
                imageUrl: imageUrl.trim(),
                authors: authors.trim(),
            },
        });

        return res.redirect("/admin/manga");
    } catch (error: any) {
        console.error("createManga error:", error);

        if (error?.code === "P2002") {
            return res.status(409).send(
                "MAL ID đã tồn tại trong database."
            );
        }

        if (error?.code === "P2003") {
            return res.status(400).send(
                "Dữ liệu có quan hệ không hợp lệ."
            );
        }

        if (error instanceof Error && error.message.includes("không hợp lệ")) {
            return res.status(400).send(error.message);
        }

        return res.status(500).send("Không thể tạo manga.");
    }
};

const updateManga = async (req: Request, res: Response) => {
    try {
        const malId = req.params.malId;

        if (typeof malId !== "string" || !/^\d+$/.test(malId)) {
            return res.status(400).send("MAL ID không hợp lệ.");
        }

        const {
            title,
            titleJapanese,
            type,
            chapters,
            status,
            publishedFrom,
            publishedTo,
            score,
            rank,
            popularity,
            scoredBy,
            members,
            favorites,
            demographics,
            synopsis,
            imageUrl,
            authors,
        } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            typeof authors !== "string" ||
            !authors.trim() ||
            typeof imageUrl !== "string" ||
            !/^https?:\/\/\S+$/i.test(imageUrl.trim())
        ) {
            return res.status(400).send(
                "Title, authors và image URL không hợp lệ."
            );
        }

        const parsedScore =
            score === "" || score == null ? null : Number(score);

        if (
            parsedScore !== null &&
            (!Number.isFinite(parsedScore) ||
                parsedScore < 0 ||
                parsedScore > 10)
        ) {
            return res.status(400).send("Score phải nằm trong khoảng 0–10.");
        }

        const from = optionalDate(publishedFrom, "Published from");
        const to = optionalDate(publishedTo, "Published to");

        if (from && to && from > to) {
            return res.status(400).send(
                "Published from không thể sau Published to."
            );
        }

        await prisma.manga.update({
            where: {
                malId: BigInt(malId),
            },
            data: {
                title: title.trim(),
                titleJapanese: optionalText(titleJapanese),
                type: optionalText(type),
                chapters: optionalInteger(chapters, "Chapters"),
                status: optionalText(status),
                publishedFrom: from,
                publishedTo: to,
                score: parsedScore,
                rank: optionalInteger(rank, "Rank", 1),
                popularity: optionalInteger(popularity, "Popularity", 1),
                scoredBy: optionalBigInt(scoredBy, "Scored by"),
                members: optionalBigInt(members, "Members"),
                favorites: optionalBigInt(favorites, "Favorites"),
                demographics: optionalText(demographics),
                synopsis: optionalText(synopsis),
                imageUrl: imageUrl.trim(),
                authors: authors.trim(),
            },
        });

        return res.redirect(`/admin/manga/${malId}`);
    } catch (error: any) {
        console.error("updateManga error:", error);

        if (error?.code === "P2025") {
            return res.status(404).send("Không tìm thấy manga.");
        }

        if (error instanceof Error && error.message.includes("không hợp lệ")) {
            return res.status(400).send(error.message);
        }

        return res.status(500).send("Không thể cập nhật manga.");
    }
};


const deleteManga = async (req: Request, res: Response) => {
    try {
        const malId = req.params.malId;

        if (typeof malId !== "string" || !/^\d+$/.test(malId)) {
            return res.status(400).json({
                success: false,
                message: "MAL ID không hợp lệ.",
            });
        }

        await prisma.manga.delete({
            where: {
                malId: BigInt(malId),
            },
        });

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

export {
    showMangaList,
    showMangaDetail,
    showMangaForm,
    optionalDate,
    optionalText,
    createManga,
    updateManga,
    deleteManga
};
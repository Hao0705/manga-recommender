import prisma from "src/config/prisma";

export const getMangaList = async ({
    search,
    status,
    type,
    sort,
    page,
    limit,
}: {
    search: string;
    status: string;
    type: string;
    sort: string;
    page: number;
    limit: number;
}) => {
    const where: any = {};

    if (search) {
        const conditions: any[] = [
            { title: { contains: search } },
        ];

        if (/^\d+$/.test(search)) {
            conditions.push({ malId: BigInt(search) });
        }

        where.OR = conditions;
    }

    if (status) where.status = status;
    if (type) where.type = type;

    const sortOptions: Record<string, any> = {
        popularity: { popularity: "asc" },
        score: { score: "desc" },
        title: { title: "asc" },
        newest: { publishedFrom: "desc" },
        rank: { rank: "asc" },
    };

    const orderBy = sortOptions[sort] ?? sortOptions.popularity;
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
        prisma.manga.count({ where: { status: "Finished" } }),
        prisma.manga.count({ where: { status: "Publishing" } }),
        prisma.manga.count({
            where: {
                OR: [{ score: null }, { score: 0 }],
            },
        }),
    ]);

    return {
        mangas: mangas.map((manga) => ({
            ...manga,
            malId: manga.malId.toString(),
            score: manga.score?.toString() ?? null,
        })),
        total,
        totalPages: Math.ceil(total / limit),
        stats: {
            totalMangas,
            completedMangas,
            publishingMangas,
            unratedMangas,
        },
    };
};


export const getMangaById = async (malId: bigint) => {
    return prisma.manga.findUnique({
        where: { malId },
        include: {
            mangaGenres: {
                include: {
                    genre: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            mangaThemes: {
                include: {
                    theme: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    });
};


// Lấy thông tin manga và các Genre, Theme đang liên kết
export const getMangaForEdit = async (malId: bigint) => {
    return prisma.manga.findUnique({
        where: { malId },
        include: {
            mangaGenres: {
                include: {
                    genre: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            mangaThemes: {
                include: {
                    theme: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    });
};

// Lấy toàn bộ Genre để hiển thị trên form
export const getAllGenres = async () => {
    return prisma.genre.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: "asc",
        },
    });
};

// Lấy toàn bộ Theme để hiển thị trên form
export const getAllThemes = async () => {
    return prisma.theme.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: "asc",
        },
    });
};

export const createManga = async (data: UpdateMangaData) => {
    const {
        genreIds,
        themeIds,
        ...mangaData
    } = data;

    return prisma.$transaction(async (tx) => {
        const manga = await tx.manga.create({
            data: mangaData,
        });

        if (genreIds.length > 0) {
            await tx.mangaGenre.createMany({
                data: genreIds.map((genreId) => ({
                    mangaId: manga.malId,
                    genreId,
                })),
            });
        }

        if (themeIds.length > 0) {
            await tx.mangaTheme.createMany({
                data: themeIds.map((themeId) => ({
                    mangaId: manga.malId,
                    themeId,
                })),
            });
        }

        return manga;
    });
};

type UpdateMangaData = {
    title: string;
    titleJapanese: string | null;
    type: string | null;
    chapters: number | null;
    status: string | null;
    publishedFrom: Date | null;
    publishedTo: Date | null;
    score: number | null;
    rank: number | null;
    popularity: number | null;
    scoredBy: bigint | null;
    members: bigint | null;
    favorites: bigint | null;
    demographics: string | null;
    synopsis: string | null;
    imageUrl: string;
    authors: string;

    genreIds: bigint[];
    themeIds: bigint[];
};

export const updateManga = async (
    malId: bigint,
    data: UpdateMangaData
) => {
    const {
        genreIds,
        themeIds,
        ...mangaData
    } = data;

    return prisma.$transaction(async (tx) => {
        // 1. Cập nhật các trường trong bảng manga.
        const updatedManga = await tx.manga.update({
            where: { malId },
            data: mangaData,
        });

        // 2. Xóa các liên kết Genre cũ.
        await tx.mangaGenre.deleteMany({
            where: { mangaId: malId },
        });

        // 3. Tạo lại các liên kết Genre được chọn.
        if (genreIds.length > 0) {
            await tx.mangaGenre.createMany({
                data: genreIds.map((genreId) => ({
                    mangaId: malId,
                    genreId,
                })),
            });
        }

        // 4. Xóa các liên kết Theme cũ.
        await tx.mangaTheme.deleteMany({
            where: { mangaId: malId },
        });

        // 5. Tạo lại các liên kết Theme được chọn.
        if (themeIds.length > 0) {
            await tx.mangaTheme.createMany({
                data: themeIds.map((themeId) => ({
                    mangaId: malId,
                    themeId,
                })),
            });
        }

        return updatedManga;
    });
};

export const deleteManga = async (malId: bigint) => {
    return prisma.manga.delete({
        where: { malId },
    });
};

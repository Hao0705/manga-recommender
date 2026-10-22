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
            mangaGenres: true,
            mangaThemes: true,
        },
    });
};

export const getMangaForEdit = async (malId: bigint) => {
    return prisma.manga.findUnique({
        where: { malId },
    });
};

export const createManga = async (data: any) => {
    return prisma.manga.create({ data });
};

export const updateManga = async (
    malId: bigint,
    data: any
) => {
    return prisma.manga.update({
        where: { malId },
        data,
    });
};

export const deleteManga = async (malId: bigint) => {
    return prisma.manga.delete({
        where: { malId },
    });
};

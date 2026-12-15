
import type { Request, Response, NextFunction } from 'express';
import { Prisma } from 'src/generated/prisma/client';
import prisma from 'src/config/prisma';

const PAGE_SIZE = 10;

type RankingType = 'popular' | 'rated';

function getQueryString(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
}

function serializeManga(
    manga: Prisma.MangaGetPayload<{
        include: {
            mangaGenres: {
                include: {
                    genre: true;
                };
            };
        };
    }>
) {
    return {
        ...manga,
        malId: manga.malId.toString(),
        score: manga.score === null ? null : Number(manga.score),
        scoredBy: manga.scoredBy?.toString() ?? null,
        members: manga.members?.toString() ?? null,
        favorites: manga.favorites?.toString() ?? null,
        genres: manga.mangaGenres.map((item) => item.genre.name),
    };
}

export async function showMangaRanking(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const ranking: RankingType =
            getQueryString(req.query.ranking) === 'rated'
                ? 'rated'
                : 'popular';

        const type = getQueryString(req.query.type);
        const genre = getQueryString(req.query.genre);

        const parsedPage = Number.parseInt(
            getQueryString(req.query.page),
            10
        );

        const page =
            Number.isInteger(parsedPage) && parsedPage > 0
                ? parsedPage
                : 1;

        const where: Prisma.MangaWhereInput = {};

        if (type) {
            where.type = type;
        }

        if (genre) {
            where.mangaGenres = {
                some: {
                    genre: {
                        name: genre,
                    },
                },
            };
        }

        if (ranking === 'rated') {
            where.score = { not: null };
            where.scoredBy = { gte: 100 };
        } else {
            where.members = { not: null };
        }

        const orderBy: Prisma.MangaOrderByWithRelationInput[] =
            ranking === 'rated'
                ? [
                    { score: 'desc' },
                    { scoredBy: 'desc' },
                    { malId: 'asc' },
                ]
                : [
                    { members: 'desc' },
                    { malId: 'asc' },
                ];

        const mangaInclude = {
            mangaGenres: {
                include: {
                    genre: true,
                },
            },
        } satisfies Prisma.MangaInclude;

        const [
            totalManga,
            aggregate,
            rankedManga,
            featuredManga,
            genres,
            chartManga,
        ] = await Promise.all([
            prisma.manga.count(),

            prisma.manga.aggregate({
                _avg: { score: true },
                _sum: { members: true },
            }),

            prisma.manga.findMany({
                where,
                orderBy,
                skip: (page - 1) * PAGE_SIZE,
                take: PAGE_SIZE,
                include: mangaInclude,
            }),

            prisma.manga.findMany({
                where,
                orderBy,
                take: 3,
                include: mangaInclude,
            }),

            prisma.genre.findMany({
                orderBy: { name: 'asc' },
                select: {
                    id: true,
                    name: true,
                },
            }),

            prisma.manga.findMany({
                where: {
                    members: { not: null },
                },
                orderBy: [
                    { members: 'desc' },
                    { malId: 'asc' },
                ],
                take: 5,
                select: {
                    malId: true,
                    title: true,
                    members: true,
                    imageUrl: true,
                },
            }),
        ]);

        const totalPages = Math.ceil(
            await prisma.manga.count({ where }) / PAGE_SIZE
        );

        res.render('client/ranking/show', {
            currentPage: 'Bảng xếp hạng',
            ranking,
            selectedType: type,
            selectedGenre: genre,
            currentPageNumber: page,
            pageSize: PAGE_SIZE,
            totalPages,
            totalManga,
            averageScore:
                aggregate._avg.score === null
                    ? null
                    : Number(aggregate._avg.score),
            totalMembers:
                aggregate._sum.members?.toString() ?? '0',

            rankedManga: rankedManga.map(serializeManga),
            featuredManga: featuredManga.map(serializeManga),

            chartManga: chartManga.map((manga) => ({
                ...manga,
                malId: manga.malId.toString(),
                members: manga.members?.toString() ?? '0',
            })),

            genres,
        });
    } catch (error) {
        next(error);
    }
}

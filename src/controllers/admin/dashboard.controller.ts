import { Request, Response, NextFunction } from 'express';
import { getAllUsers } from 'src/services/user.service';
import prisma from 'src/config/prisma';


const getAdminUserPage = async (req: Request, res: Response) => {
    const users = await getAllUsers();
    return res.render('admin/user/show.ejs', {
        currentPage: "Quản lý người dùng",
        users: users
    });
}


const getAdminCommentPage = async (req: Request, res: Response) => {

    return res.render('admin/comment/show.ejs', {
        currentPage: "Quản lý bình luận"
    });

}
const getAdminReportPage = async (req: Request, res: Response) => {

    return res.render('admin/report/show.ejs', {
        currentPage: "Báo cáo"
    });
}

const getDashboardPage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const [totalMangas, totalUsers, genreStats] =
            await Promise.all([
                prisma.manga.count(),
                prisma.user.count(),

                prisma.mangaGenre.groupBy({
                    by: ['genreId'],
                    _count: {
                        mangaId: true,
                    },
                    orderBy: {
                        _count: {
                            mangaId: 'desc',
                        },
                    },
                }),
            ]);

        // Lấy tên các thể loại có truyện
        const genreIds = genreStats.map(item => item.genreId);

        const genres = genreIds.length > 0
            ? await prisma.genre.findMany({
                where: {
                    id: { in: genreIds },
                },
                select: {
                    id: true,
                    name: true,
                },
            })
            : [];

        const genreNameMap = new Map(
            genres.map(genre => [
                genre.id.toString(),
                genre.name,
            ])
        );

        // Ghép tên thể loại và số lượng truyện
        const sortedGenres = genreStats
            .map(item => ({
                name: genreNameMap.get(
                    item.genreId.toString()
                ),
                count: item._count.mangaId,
            }))
            .filter(
                (item): item is {
                    name: string;
                    count: number;
                } => item.name !== undefined
            )
            .sort((a, b) => b.count - a.count);

        // Lấy 3 thể loại có số lượng truyện cao nhất
        const topGenres = sortedGenres.slice(0, 3);

        // Gộp các thể loại còn lại thành Other
        const otherCount = sortedGenres
            .slice(3)
            .reduce((sum, genre) => sum + genre.count, 0);

        const totalGenreAssignments = sortedGenres
            .reduce((sum, genre) => sum + genre.count, 0);

        const chartGenres = [
            ...topGenres,
            ...(otherCount > 0
                ? [{ name: 'Other', count: otherCount }]
                : []),
        ];

        // Chuẩn bị dữ liệu cho Chart.js
        const genreChartData = {
            labels: chartGenres.map(genre => genre.name),

            counts: chartGenres.map(genre => genre.count),

            percentages: chartGenres.map(genre =>
                totalGenreAssignments > 0
                    ? Number(
                        (
                            genre.count /
                            totalGenreAssignments *
                            100
                        ).toFixed(1)
                    )
                    : 0
            ),
        };

        // Truyền dữ liệu sang EJS
        const genreChartDataJson = JSON.stringify(
            genreChartData
        ).replace(/</g, '\\u003c');

        return res.render('admin/dashboard/show.ejs', {
            totalMangas,
            totalUsers,
            genreChartData,
            genreChartDataJson,
            currentPage: "Tổng quan"
        });
    } catch (error) {
        next(error);
    }
};

export {
    getDashboardPage, getAdminUserPage,
    getAdminCommentPage, getAdminReportPage
};


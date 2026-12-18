import prisma from "src/config/prisma";
import { checkUserFavorite } from "src/services/manga.service";

export const toggleFavoriteService = async (
    userId: number,
    mangaId: bigint
) => {
    // 1. Kiểm tra truyện có tồn tại không
    const manga = await prisma.manga.findUnique({
        where: { malId: mangaId },
        select: { malId: true }
    });

    if (!manga) { return null; }

    // 2. Kiểm tra người dùng đã yêu thích truyện chưa
    const favorite = await checkUserFavorite(userId, mangaId);

    // 3. Nếu đã yêu thích thì xóa
    if (favorite) {
        await prisma.userFavorite.delete({
            where: {
                userId_mangaId: {
                    userId,
                    mangaId
                }
            }
        });

        return {
            isFavorite: false,
            message: "Đã xóa truyện khỏi danh sách yêu thích."
        };
    }

    // 4. Nếu chưa yêu thích thì thêm mới
    await prisma.userFavorite.create({
        data: {
            userId,
            mangaId
        }
    });

    return {
        isFavorite: true,
        message: "Đã thêm truyện vào danh sách yêu thích."
    };
};

// Lấy danh sách truyện yêu thích của người dùng
export const getFavoriteListService = async (userId: number) => {

    const favorites = await prisma.userFavorite.findMany({
        where: {
            userId
        },

        include: {
            manga: true
        },

        orderBy: {
            createdAt: 'desc'
        }
    });

    return favorites;
};
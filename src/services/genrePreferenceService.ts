import prisma from "src/config/prisma";

// Lấy danh sách tất cả thể loại
export const getAllGenres = async () => {
    return await prisma.genre.findMany({
        select: {
            id: true,
            name: true
        },
        orderBy: {
            name: "asc"
        }
    });
};

// Kiểm tra người dùng đã thiết lập sở thích chưa
export const hasUserGenrePreferences = async (userId: number) => {
    const count = await prisma.userGenrePreference.count({
        where: {
            userId
        }
    });

    return count > 0;
};

// Lưu sở thích thể loại ban đầu của người dùng
export const saveUserGenrePreferences = async (
    userId: number,
    genreIds: bigint[]
) => {
    return await prisma.$transaction(async (tx) => {

        // Kiểm tra người dùng đã thiết lập sở thích chưa
        const existingCount = await tx.userGenrePreference.count({
            where: {
                userId
            }
        });

        if (existingCount > 0) {
            throw new Error("GENRE_PREFERENCES_ALREADY_EXISTS");
        }

        // Kiểm tra các thể loại có tồn tại trong database không
        const validGenres = await tx.genre.findMany({
            where: {
                id: {
                    in: genreIds
                }
            },
            select: {
                id: true
            }
        });

        if (validGenres.length !== genreIds.length) {
            throw new Error("INVALID_GENRE_IDS");
        }

        // Lưu danh sách sở thích
        return await tx.userGenrePreference.createMany({
            data: genreIds.map((genreId) => ({
                userId,
                genreId,
                preferenceWeight: 1.000
            }))
        });
    });
};

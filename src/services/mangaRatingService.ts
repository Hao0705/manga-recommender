
import prisma from "src/config/prisma";

// Lấy danh sách đánh giá của truyện
export const getMangaRatingsService = async (mangaId: bigint) => {
    const ratings = await prisma.mangaRating.findMany({
        where: {
            mangaId
        },
        orderBy: {
            updatedAt: "desc"
        },
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    displayName: true
                }
            }
        }
    });

    return ratings;
};

// Dữ liệu đầu vào khi tạo/cập nhật đánh giá
interface SaveMangaRatingInput {
    userId: number;
    mangaId: bigint;
    rating: number;
    content: string;
}

// Thêm hoặc cập nhật đánh giá
export const saveMangaRatingService = async (
    input: SaveMangaRatingInput
) => {
    const { userId, mangaId, rating, content } = input;

    const trimmedContent = content.trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error("Điểm đánh giá phải từ 1 đến 5 sao.");
    }

    if (!trimmedContent) {
        throw new Error("Nội dung nhận xét không được để trống.");
    }

    if (trimmedContent.length > 1000) {
        throw new Error("Nhận xét không được vượt quá 1000 ký tự.");
    }

    return prisma.$transaction(async (tx) => {
        // Kiểm tra người dùng đã đánh giá truyện chưa
        const existingRating = await tx.mangaRating.findUnique({
            where: {
                userId_mangaId: {
                    userId,
                    mangaId
                }
            }
        });

        // Lưu hoặc cập nhật đánh giá
        const savedRating = await tx.mangaRating.upsert({
            where: {
                userId_mangaId: {
                    userId,
                    mangaId
                }
            },
            create: {
                userId,
                mangaId,
                rating,
                content: trimmedContent
            },
            update: {
                rating,
                content: trimmedContent
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        displayName: true
                    }
                }
            }
        });

        // Chỉ tăng scoredBy nếu đây là đánh giá mới
        if (!existingRating) {
            await tx.manga.update({
                where: {
                    malId: mangaId
                },
                data: {
                    scoredBy: {
                        increment: 1
                    }
                }
            });
        }

        return savedRating;
    });
};

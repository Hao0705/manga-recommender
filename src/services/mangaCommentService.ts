import prisma from "src/config/prisma";

// Lấy danh sách bình luận của một manga
export const getMangaCommentsService = async (
    mangaId: bigint
) => {

    const comments = await prisma.mangaComment.findMany({

        where: {
            mangaId,
            deletedAt: null
        },

        orderBy: {
            createdAt: "desc"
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

    return comments;
};


interface CreateMangaCommentInput {
    userId: number;
    mangaId: bigint;
    content: string;
}
// Tạo bình luận cho một manga
export const createMangaCommentService = async (
    input: CreateMangaCommentInput
) => {

    const { userId, mangaId, content } = input;

    // Kiểm tra nội dung
    const trimmedContent = content.trim();

    if (!trimmedContent) {
        throw new Error("Nội dung bình luận không được để trống.");
    }

    if (trimmedContent.length > 1000) {
        throw new Error("Bình luận không được vượt quá 1000 ký tự.");
    }

    // Tạo bình luận
    const comment = await prisma.mangaComment.create({

        data: {
            userId,
            mangaId,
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

    return comment;
};

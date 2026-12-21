import { Request, Response, NextFunction } from "express";
import { getMangaCommentsService, createMangaCommentService } from "src/services/mangaCommentService";

export const getMangaComments = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    try {

        const mangaId = req.params.mangaId;

        // Kiểm tra mangaId
        if (
            typeof mangaId !== "string" ||
            !/^[1-9]\d*$/.test(mangaId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Mã truyện không hợp lệ."
            });
        }

        // Chuyển sang BigInt
        const comments = await getMangaCommentsService(
            BigInt(mangaId)
        );

        // Trả dữ liệu
        return res.status(200).json({
            success: true,
            comments: comments.map(comment => ({
                id: comment.id.toString(),
                content: comment.content,
                createdAt: comment.createdAt,
                user: comment.user
            }))
        });

    } catch (error) {
        next(error);
    }
};


export const createMangaComment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    try {

        const mangaId = req.params.mangaId;
        const { content } = req.body;

        console.log("Received mangaId:", mangaId); // Debugging line
        console.log("Received comment content:", content); // Debugging line
        // Kiểm tra mangaId
        if (
            typeof mangaId !== "string" ||
            !/^[1-9]\d*$/.test(mangaId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Mã truyện không hợp lệ."
            });
        }

        // Kiểm tra nội dung
        if (typeof content !== "string") {
            return res.status(400).json({
                success: false,
                message: "Nội dung bình luận không hợp lệ."
            });
        }

        // Lấy userId từ Passport
        const user = req.user as Express.User & {
            id: number;
        };
        console.log("Authenticated user:", req.user);
        // Gọi service
        const comment = await createMangaCommentService({
            userId: user.id,
            mangaId: BigInt(mangaId),
            content
        });

        // Trả kết quả
        return res.status(201).json({
            success: true,
            message: "Đăng bình luận thành công.",

            comment: {
                id: comment.id.toString(),
                content: comment.content,
                createdAt: comment.createdAt,
                user: comment.user
            }
        });

    } catch (error) {
        next(error);
    }
};

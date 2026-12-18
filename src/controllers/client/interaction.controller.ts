import { Request, Response, NextFunction } from "express";
import { MangaInteractionType } from "src/generated/prisma/client";
import { createInteractionService } from "src/services/interaction.service";

export const createInteraction = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // Lấy ID người dùng đang đăng nhập
        const userId = req.user!.id;

        // Lấy dữ liệu từ request
        const { mangaId } = req.params;
        const { eventType, metadata } = req.body;

        // Kiểm tra mangaId
        if (typeof mangaId !== "string" || !/^[1-9]\d*$/.test(mangaId)) {
            return res.status(400).json({
                success: false,
                message: "Mã truyện không hợp lệ."
            });
        }

        // Kiểm tra eventType
        const validEventTypes = Object.values(MangaInteractionType);

        if (!validEventTypes.includes(eventType)) {
            return res.status(400).json({
                success: false,
                message: "Loại tương tác không hợp lệ."
            });
        }

        // Ghi nhận tương tác
        await createInteractionService({
            userId,
            mangaId: BigInt(mangaId),
            eventType,
            metadata
        });

        return res.status(201).json({
            success: true,
            message: "Ghi nhận tương tác thành công."
        });

    } catch (error) {
        next(error);
    }
};
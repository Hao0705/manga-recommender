import prisma from "src/config/prisma";
import { MangaInteractionType } from "src/generated/prisma/client";

interface CreateInteractionInput {
    userId: number;
    mangaId: bigint;
    eventType: MangaInteractionType;
    metadata?: object;
}

export const createInteractionService = async (
    data: CreateInteractionInput
) => {
    return await prisma.userMangaInteraction.create({
        data: {
            userId: data.userId,
            mangaId: data.mangaId,
            eventType: data.eventType,
            metadata: data.metadata
        }
    });
};
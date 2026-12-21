
import prisma from "src/config/prisma";

export const getUserProfile = async (userId: number) => {
    return await prisma.user.findUnique({
        where: {
            id: userId
        },
        select: {
            id: true,
            username: true,
            email: true,
            displayName: true,
            createdAt: true,

            genrePreferences: {
                select: {
                    genre: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            }
        }
    });
};

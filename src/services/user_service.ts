import { RowDataPacket } from "mysql2";
import prisma from "src/config/prisma";

interface User extends RowDataPacket {
    id: number;
    name: string;
    email: string;
    address: string;
}

const getAllUsers = async () => {
    try {
        const results = await prisma.user.findMany({
            orderBy: {
                createdAt: "desc"
            }
        });

        return results;
    } catch (error) {
        console.error("Error fetching users:", error);
        return [];
    }
};

const handleCreateUser = async (userData: {
    name: string;
    email: string;
    address: string;
}) => {
    try {
        const result = await prisma.user.create({
            data: {
                username: userData.name,
                email: userData.email,
                displayName: userData.address,
                isActive: true,
                passwordHash: 'gggff',
            },
        });
        console.log(result);
        return result;
    } catch (err) {
        console.error(err);
        throw err;
    }
};

const handleDeleteUser = async (id: string | string[]) => {
    try {
        const result = await prisma.user.delete({
            where: {
                id: +id, // or email: "bert@prisma.io"
            },
        });
        return result;
    } catch (err) {
        console.log(err);
        return [];
    }
};

const handleViewUser = async (id: string | string[]) => {
    try {
        const result = await prisma.user.findUnique({
            where: { id: +id },
        });

        return result;
    } catch (err) {
        console.log(err);
        throw err;
    }
};

const handleUpdateUser = async (userData: {
    name: string;
    email: string;
    address: string;
    id: string | string[];
}) => {
    try {
        const result = await prisma.user.update({
            data: {
                username: userData.name,
                email: userData.email,
                displayName: userData.address,
                isActive: true,
                passwordHash: 'gggff',
            },
            where: {
                id: +userData.id,
            },
        });

        console.log(result);
    } catch (err) {
        console.log(err);
    }
};


export {
    getAllUsers,
    handleCreateUser,
    handleDeleteUser,
    handleViewUser,
    handleUpdateUser,
};

import { hash } from "bcryptjs";
import prisma from "src/config/prisma";

// GET: Lấy thông tin người dùng theo ID
const getAdminUserByIdService = async (userId: number) => {
    return await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            username: true,
            email: true,
            displayName: true,
            createdAt: true,
            isActive: true,
            roleId: true
        }
    });
};

// PATCH: Cập nhật thông tin người dùng
const updateAdminUserService = async (
    userId: number,
    data: {
        username: string;
        email: string;
        displayName: string;
        isActive: boolean;
        role: number;
    }
) => {
    const existingUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true }
    });

    if (!existingUser) {
        return null;
    }

    return await prisma.user.update({
        where: { id: userId },
        data: {
            username: data.username,
            email: data.email,
            displayName: data.displayName || null,
            isActive: data.isActive,
            roleId: BigInt(data.role)
        },
        select: {
            id: true,
            username: true,
            email: true,
            displayName: true,
            createdAt: true,
            isActive: true,
            roleId: true
        }
    });
};

// Khóa hoặc mở khóa tài khoản
const toggleAdminUserStatusService = async (
    userId: number,
    isActive: boolean
) => {
    const existingUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true }
    });

    if (!existingUser) {
        return false;
    }

    await prisma.user.update({
        where: { id: userId },
        data: { isActive }
    });

    return true;
};

// POST: Tạo người dùng mới
const createAdminUserService = async (data: {
    username: string;
    email: string;
    password: string;
    displayName: string;
    roleId: number;
    isActive: boolean;
}) => {
    const passwordHash = await hash(data.password, 12);

    return await prisma.user.create({
        data: {
            username: data.username,
            email: data.email,
            passwordHash,
            displayName: data.displayName || null,
            roleId: BigInt(data.roleId),
            isActive: data.isActive
        },
        select: {
            id: true,
            username: true,
            email: true,
            displayName: true,
            createdAt: true,
            isActive: true,
            roleId: true
        }
    });
};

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

export {
    getAdminUserByIdService,
    updateAdminUserService,
    toggleAdminUserStatusService,
    createAdminUserService,
    getAllUsers
};
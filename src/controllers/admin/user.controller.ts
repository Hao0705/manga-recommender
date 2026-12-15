import { Request, Response } from "express";
import { Prisma } from "src/generated/prisma/client";
import { getAdminUserByIdService, updateAdminUserService, toggleAdminUserStatusService, 
        createAdminUserService } from "src/services/user.service";

// GET /admin/api/users/:id
const getAdminUserById = async (req: Request, res: Response) => {
    const userId = Number(req.params.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "ID người dùng không hợp lệ."
        });
    }

    try {
        const user = await getAdminUserByIdService(userId);

        if (!user) {
            return res.status(404).json({
                message: "Không tìm thấy người dùng."
            });
        }

        return res.json({
            user: {
                ...user,
                roleId: Number(user.roleId)
            }
        });
    } catch (error) {
        console.error("Lỗi lấy thông tin người dùng:", error);

        return res.status(500).json({
            message: "Không thể tải thông tin người dùng."
        });
    }
};

// PATCH /admin/api/users/:id
const updateAdminUser = async (req: Request, res: Response) => {
    const userId = Number(req.params.id);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "ID người dùng không hợp lệ."
        });
    }

    const { username, email, displayName, isActive, role } = req.body;

    if (
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof displayName !== "string" ||
        typeof isActive !== "boolean" ||
        !Number.isInteger(role) ||
        ![1, 2].includes(role)
    ) {
        return res.status(400).json({
            message: "Dữ liệu cập nhật không hợp lệ."
        });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim();
    const normalizedDisplayName = displayName.trim();

    if (
        !normalizedUsername ||
        normalizedUsername.length > 50 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        normalizedEmail.length > 255 ||
        normalizedDisplayName.length > 100
    ) {
        return res.status(400).json({
            message: "Vui lòng kiểm tra username, email và tên hiển thị."
        });
    }

    try {
        const user = await updateAdminUserService(userId, {
            username: normalizedUsername,
            email: normalizedEmail,
            displayName: normalizedDisplayName,
            isActive,
            role
        });

        if (!user) {
            return res.status(404).json({
                message: "Không tìm thấy người dùng."
            });
        }

        return res.json({
            message: "Cập nhật người dùng thành công.",
            user: {
                ...user,
                roleId: Number(user.roleId)
            }
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return res.status(409).json({
                message: "Username hoặc email đã được sử dụng."
            });
        }

        console.error("Lỗi cập nhật người dùng:", error);

        return res.status(500).json({
            message: "Không thể cập nhật người dùng."
        });
    }
};

// PATCH /admin/api/users/:id/status
export async function toggleAdminUserStatus(
    req: Request,
    res: Response
) {
    const userId = Number(req.params.id);
    const { isActive } = req.body;

    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "ID người dùng không hợp lệ."
        });
    }

    if (typeof isActive !== "boolean") {
        return res.status(400).json({
            message: "Trạng thái tài khoản không hợp lệ."
        });
    }

    try {
        const updated = await toggleAdminUserStatusService(
            userId,
            isActive
        );

        if (!updated) {
            return res.status(404).json({
                message: "Không tìm thấy người dùng."
            });
        }

        return res.status(200).json({
            message: isActive
                ? "Đã mở khóa tài khoản thành công."
                : "Đã khóa tài khoản thành công."
        });
    } catch (error) {
        console.error("Lỗi cập nhật trạng thái người dùng:", error);

        return res.status(500).json({
            message: "Lỗi máy chủ khi cập nhật trạng thái tài khoản."
        });
    }
}

// POST /admin/api/users
export async function createAdminUser(
    req: Request,
    res: Response
) {
    try {
        const {
            username,
            email,
            password,
            displayName,
            roleId,
            isActive
        } = req.body;

        // Kiểm tra trường bắt buộc
        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Username, email và mật khẩu là bắt buộc."
            });
        }

        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (normalizedUsername.length > 50) {
            return res.status(400).json({
                message: "Username không được vượt quá 50 ký tự."
            });
        }

        if (
            normalizedEmail.length > 255 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
            return res.status(400).json({
                message: "Email không hợp lệ."
            });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                message: "Mật khẩu phải có từ 8 đến 128 ký tự."
            });
        }

        if (
            displayName !== undefined &&
            displayName !== null &&
            typeof displayName !== "string"
        ) {
            return res.status(400).json({
                message: "Tên hiển thị không hợp lệ."
            });
        }

        const normalizedDisplayName =
            typeof displayName === "string"
                ? displayName.trim()
                : "";

        if (normalizedDisplayName.length > 100) {
            return res.status(400).json({
                message: "Tên hiển thị không được vượt quá 100 ký tự."
            });
        }

        const parsedRoleId =
            roleId === undefined || roleId === null || roleId === ""
                ? 1
                : Number(roleId);

        if (![1, 2].includes(parsedRoleId)) {
            return res.status(400).json({
                message: "Vai trò không hợp lệ."
            });
        }

        if (
            isActive !== undefined &&
            typeof isActive !== "boolean"
        ) {
            return res.status(400).json({
                message: "Trạng thái tài khoản không hợp lệ."
            });
        }

        const user = await createAdminUserService({
            username: normalizedUsername,
            email: normalizedEmail,
            password,
            displayName: normalizedDisplayName,
            roleId: parsedRoleId,
            isActive: isActive ?? true
        });

        return res.status(201).json({
            message: "Đã thêm người dùng thành công.",
            user: {
                ...user,
                roleId: Number(user.roleId)
            }
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return res.status(409).json({
                message: "Username hoặc email đã tồn tại."
            });
        }

        console.error("Lỗi thêm người dùng:", error);

        return res.status(500).json({
            message: "Lỗi máy chủ khi thêm người dùng."
        });
    }
}

export {
    getAdminUserById,
    updateAdminUser
};
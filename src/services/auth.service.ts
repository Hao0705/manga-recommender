import prisma from "src/config/prisma";
import bcrypt from "bcryptjs";
import { RegisterInput, LoginInput } from "src/validators/auth.validator";
import { Prisma } from "src/generated/prisma/client";

export const registerService = async (data: RegisterInput) => {
    // Kiểm tra email hoặc username đã tồn tại
    // Thay vì lấy tất cả các trường, chỉ lấy email và username để kiểm tra, kết quả truy vẫn cũng chỉ cần email và username thay vì lấy tất cả các trường, chỉ lấy email và username để kiểm tra, 
    // kết quả truy vấn cũng chỉ cần email và username thay vì lấy tất cả các trường.
    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { email: data.email },
                { username: data.username },
            ],
        },
        select: {
            email: true,
            username: true,
        },
    });

    if (existingUser?.email === data.email) {
        throw new Error("Email này đã được sử dụng.");
    }

    if (existingUser?.username === data.username) {
        throw new Error("Tên đăng nhập đã tồn tại.");
    }

    // Hash mật khẩu
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Tạo tài khoản
    // Nếu không sử dụng select, thì kết quả trả về sẽ bao gồm tất cả các trường của bảng User, bao gồm cả passwordHash.
    try {
        const user = await prisma.user.create({
            data: {
                username: data.username,
                email: data.email,
                passwordHash,
                displayName: data.displayName || null,
                roleId: 1n,
            },
            select: {
                id: true,
                username: true,
                email: true,
                displayName: true,
                createdAt: true,
            },
        });

        return user;
    }
    catch (error) {
        // Xử lý trường hợp dữ liệu bị trùng đồng thời
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            const target = error.meta?.target;

            if (Array.isArray(target) && target.includes("email")) {
                throw new Error("Email đã được sử dụng.");
            }

            if (Array.isArray(target) && target.includes("username")) {
                throw new Error("Tên đăng nhập đã được sử dụng.");
            }

            throw new Error("Dữ liệu tài khoản đã tồn tại.");
        }

        // Những lỗi khác tiếp tục được chuyển lên tầng xử lý phía trên
        throw error;
    }

};

export const loginService = async (data: LoginInput) => {
    const identifier = data.identifier.trim();

    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { email: identifier.toLowerCase() },
                { username: identifier },
            ],
        },
    });

    if (!user) {
        throw new Error("Thông tin đăng nhập không chính xác.");
    }

    // Kiểm tra trạng thái tài khoản
    if (!user.isActive) {
        throw new Error("Tài khoản đã bị khóa hoặc vô hiệu hóa.");
    }

    // So sánh mật khẩu nhập vào với mật khẩu đã hash
    const isPasswordValid = await bcrypt.compare(
        data.password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new Error("Thông tin đăng nhập không chính xác.");
    }

    return {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        roleId: user.roleId,
    };
};
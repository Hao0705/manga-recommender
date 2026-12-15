
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { loginService } from "src/services/auth.service";
import prisma from "src/config/prisma";

// Cấu hình Passport Local Strategy
const configPassportLocal = () => {

    passport.use(
        "local",
        new LocalStrategy(
            {
                usernameField: "identifier",
                passwordField: "password"
            },
            async (identifier, password, done) => {

                try {
                    // Xác thực tài khoản thông qua Service
                    const user = await loginService({
                        identifier,
                        password,
                        rememberMe: false
                    });

                    // Xác thực thành công
                    return done(null, user);

                } catch (error) {

                    // Sai thông tin đăng nhập hoặc tài khoản bị khóa
                    if (
                        error instanceof Error &&
                        [
                            "Thông tin đăng nhập không chính xác.",
                            "Tài khoản đã bị khóa hoặc vô hiệu hóa."
                        ].includes(error.message)
                    ) {
                        return done(null, false, {
                            message: error.message
                        });
                    }

                    // Lỗi hệ thống
                    return done(error);
                }
            }
        )
    );

    // Chuyển thông tin user thành dữ liệu lưu trong session
    passport.serializeUser((user: Express.User, done) => {
        done(null, user.id);
    });

    // Khôi phục thông tin user từ session
    passport.deserializeUser(async (id: number, done) => {

        try {
            const user = await prisma.user.findUnique({
                where: {
                    id
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    displayName: true,
                    roleId: true,
                    isActive: true
                }
            });

            // Tài khoản không tồn tại hoặc đã bị khóa
            if (!user || !user.isActive) {
                return done(null, false);
            }

            return done(null, user);

        } catch (error) {
            return done(error);
        }
    });
};

export default configPassportLocal;

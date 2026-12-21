import { Request, Response, NextFunction } from "express";
import passport from "passport";
import { registerSchema, loginSchema } from "src/validators/auth.validator";
import { registerService } from "src/services/auth.service";
import { hasUserGenrePreferences } from "src/services/genrePreferenceService";

// Render giao diện đăng nhập và đăng ký
export const showLoginRegisterPage = (req: Request, res: Response) => {
    return res.render("client/auth/login.register.ejs");
};

// Đăng ký tài khoản
export const register = async (req: Request, res: Response) => {
    // 1. Kiểm tra dữ liệu bằng Zod
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Dữ liệu đăng ký không hợp lệ.",
            errors: result.error.flatten().fieldErrors,
        });
    }

    try {
        // 2. Gọi Service để xử lý nghiệp vụ
        const user = await registerService(result.data);

        // 3. Trả kết quả về client
        return res.status(201).json({
            success: true,
            message: "Đăng ký tài khoản thành công!",
            data: user,
        });

    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Không thể đăng ký tài khoản.";

        const isDuplicate = [
            "Email này đã được sử dụng.",
            "Tên đăng nhập đã tồn tại.",
            "Email đã được sử dụng.",
            "Tên đăng nhập đã được sử dụng.",
            "Dữ liệu tài khoản đã tồn tại.",
        ].includes(message);

        return res.status(isDuplicate ? 409 : 500).json({
            success: false,
            message: isDuplicate
                ? message
                : "Đã xảy ra lỗi khi đăng ký tài khoản.",
        });
    }
};

// Đăng nhập

export const login = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    // 1. Kiểm tra dữ liệu bằng Zod
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Dữ liệu đăng nhập không hợp lệ.",
            errors: result.error.flatten().fieldErrors,
        });
    }

    // 2. Passport xác thực tài khoản bằng LocalStrategy
    passport.authenticate(
        "local",
        (error: Error | null, user: Express.User | false, info: { message?: string }) => {

            // Xử lý lỗi hệ thống
            if (error) {
                return next(error);
            }

            // Xác thực thất bại
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: info?.message || "Thông tin đăng nhập không chính xác."
                });
            }

            // 3. Đăng nhập và tạo Session
            req.logIn(user, async (loginError) => {

                if (loginError) {
                    return next(loginError);
                }

                try {

                    let redirect: string;

                    // Nếu là Admin
                    if (user.roleId === 2n) {
                        redirect = "/admin";
                    }

                    // Nếu là người dùng thông thường
                    else {

                        // Kiểm tra người dùng đã có sở thích thể loại chưa
                        const hasPreferences = await hasUserGenrePreferences(user.id);

                        // Chưa có -> Chuyển đến form khảo sát
                        // Đã có -> Chuyển đến trang chủ
                        redirect = hasPreferences
                            ? "/client"
                            : "/client/genre-preferences";
                    }

                    const rememberMe = result.data.rememberMe;

                    req.session.cookie.maxAge = rememberMe
                        ? 30 * 24 * 60 * 60 * 1000
                        : undefined;

                    return res.status(200).json({
                        success: true,
                        message: "Đăng nhập thành công!",
                        redirect,
                        data: {
                            id: user.id,
                            username: user.username,
                            email: user.email,
                            displayName: user.displayName,
                            roleId: user.roleId.toString()
                        }
                    });

                } catch (error) {
                    return next(error);
                }
            });
        }
    )(req, res, next);
};

export const logout = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    // Đăng xuất khỏi Passport
    req.logout((error) => {

        if (error) {
            return next(error);
        }

        // Xóa Session
        req.session.destroy((error) => {

            if (error) {
                return next(error);
            }

            // Xóa Cookie Session trên trình duyệt
            res.clearCookie("connect.sid");

            return res.status(200).json({
                success: true,
                message: "Đăng xuất thành công!",
                redirect: "/auth"
            });
        });
    });
};
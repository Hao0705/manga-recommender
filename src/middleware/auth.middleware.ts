import { Request, Response, NextFunction } from "express";

// Kiểm tra người dùng đã đăng nhập hay chưa, nếu chưa thì chuyển hướng đến trang đăng nhập
export const requireAuth = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    if (req.isAuthenticated()) {
        return next();
    }

    return res.redirect("/auth");
};

export const requireAuthApi = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    if (req.isAuthenticated()) {
        return next();
    }

    return res.status(401).json({
        success: false,
        message: "Vui lòng đăng nhập để sử dụng chức năng này.",
        redirectUrl: "/auth"
    });
};

// Thiết lập biến locals để hiển thị avatar dùng trong các view
export const setAvatarLocals = (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    res.locals.avatarLetter =
        user?.username?.charAt(0).toUpperCase() || "U";

    next();
};

export const setUserLocals = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.locals.user = req.user;
    next();
};

const formatDate = (date: Date | null) => {
    if (!date) return "Chưa cập nhật";

    return new Intl.DateTimeFormat("vi-VN").format(date);
};

// Thiết lập hàm formatDate cho các view
export const setFormatDateLocals = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.locals.formatDate = formatDate;
    next();
};
import { Request, Response, NextFunction } from "express";

// Kiểm tra người dùng đã đăng nhập
export const requireAuth = (
    req: Request,
    res: Response,
    next: NextFunction
) => {

    if (req.isAuthenticated()) {
        return next();
    }

    return res.redirect("/");
};

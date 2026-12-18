
import express from 'express';
import dotenv from "dotenv";
import path from 'path';
import webRoutes from "src/routes/web";
import configPassportLocal from "src/middleware/passport.local";
import session from "express-session";
import passport from "passport";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import prisma from "src/config/prisma";
import { setFormatDateLocals, setUserLocals, setAvatarLocals } from 'src/middleware/auth.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Cấu hình EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 2. Cấu hình request body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Cấu hình static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// 4. Cấu hình Passport Local Strategy
configPassportLocal();

// 5. Cấu hình Session
app.use(
    session({
        secret: process.env.SESSION_SECRET!,
        resave: false,
        saveUninitialized: false,

        // Lưu session vào MySQL thông qua Prisma
        store: new PrismaSessionStore(
            prisma,
            {
                checkPeriod: 2 * 60 * 1000,
                dbRecordIdIsSessionId: true,
            }
        ),

        // Cấu hình cookie
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        },
    })
);

// 6. Khởi tạo Passport
app.use(passport.initialize());

// 7. Kết nối Passport với Session
app.use(passport.session());

// 8. Thiết lập các biến locals
app.use(setFormatDateLocals);
app.use(setAvatarLocals);
app.use(setUserLocals);

// 9. Khai báo các routes
webRoutes(app);

// 10. Khởi chạy server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

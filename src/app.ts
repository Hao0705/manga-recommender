import express from 'express';
import dotenv from "dotenv";
import path from 'path';
import webRoutes from "src/routes/web";
import configPassportLocal from "src/middleware/passport.local";
import session from "express-session";
import passport from "passport";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import prisma from "src/config/prisma";

dotenv.config()
const app = express();
const PORT = process.env.PORT || 3000;

// Cấu hình EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// config req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// config static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Cấu hình Passport Local Strategy
configPassportLocal();

// Cấu hình Session

app.use(
    session({
        secret: process.env.SESSION_SECRET!,
        resave: false,
        saveUninitialized: false,

        store: new PrismaSessionStore(
            prisma,
            {
                checkPeriod: 2 * 60 * 1000,
                dbRecordIdIsSessionId: true,
            }
        ),

        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        },
    })
);

// Khởi tạo Passport
app.use(passport.initialize());

// Kết nối Passport với Session
app.use(passport.session());

// Sử dụng các routes được khai báo trong web.ts
webRoutes(app);

app.listen(PORT, () => {
    console.log(`Server is running on port 123 ${PORT}`);
});


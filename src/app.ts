import express from 'express';
import dotenv from "dotenv";
import path from 'path';
import webRoutes from "src/routes/web";

dotenv.config()
const app = express();
const PORT = process.env.PORT || 3000;

// Cấu hình EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// config req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cấu hình static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// Sử dụng các routes được khai báo trong web.ts
webRoutes(app);

app.listen(PORT, () => {
    console.log(`Server is running on port 123 ${PORT}`);
});


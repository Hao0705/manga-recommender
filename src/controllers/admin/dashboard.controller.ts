import { Request, Response } from 'express';
import { getAllUsers, handleCreateUser, handleDeleteUser, handleViewUser, handleUpdateUser } from 'src/services/user_service';

const getDashboardPage = async (req: Request, res: Response) => {

    return res.render('admin/dashboard/show.ejs', {
        currentPage: "Tổng quan"
    });
}

const getAdminUserPage = async (req: Request, res: Response) => {
    const users = await getAllUsers();
    return res.render('admin/user/show.ejs', {
        currentPage: "Quản lý người dùng",
        users: users
    });
}


const getAdminCommentPage = async (req: Request, res: Response) => {

    return res.render('admin/comment/show.ejs', {
        currentPage: "Quản lý bình luận"
    });

}
const getAdminReportPage = async (req: Request, res: Response) => {

    return res.render('admin/report/show.ejs', {
        currentPage: "Báo cáo"
    });
}
export {
    getDashboardPage, getAdminUserPage,
    getAdminCommentPage, getAdminReportPage
};
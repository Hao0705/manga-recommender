import { initUsersTable } from "./users-table.js";
import { initUserInfo } from "./user-info.js";
import { initUserEdit } from "./user-edit.js";
import { initUserStatusToggle } from "./user-lock.js";
import { initUserCreate } from "./user-create.js";

function initUsersPage() {
    initUsersTable();
    initUserInfo();
    initUserEdit();
    initUserStatusToggle();
    initUserCreate();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUsersPage, {
        once: true
    });
} else {
    initUsersPage();
}

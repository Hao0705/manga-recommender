// public/js/pages/users-table.js

export function initUsersTable() {
    const tableBody = document.getElementById("usersTableBody");
    const searchInput = document.getElementById("userSearch");
    const roleFilter = document.getElementById("roleFilter");
    const pageSizeSelect = document.getElementById("pageSize");
    const resultCount = document.getElementById("usersResultCount");
    const pageInfo = document.getElementById("usersPageInfo");
    const prevButton = document.getElementById("usersPrevPage");
    const nextButton = document.getElementById("usersNextPage");

    const userTabs = Array.from(
        document.querySelectorAll(".users-tab")
    );

    const rows = tableBody
        ? Array.from(tableBody.querySelectorAll(".users-row"))
        : [];

    if (!tableBody) {
        console.warn("Không tìm thấy #usersTableBody");
        return;
    }

    let currentPage = 1;
    let selectedStatus = "all";

    function normalizeText(value) {
        return String(value ?? "")
            .trim()
            .toLocaleLowerCase("vi-VN");
    }

    function normalizeRole(value) {
        const role = normalizeText(value);

        if (
            ["2", "admin", "administrator", "quản trị viên"].includes(role)
        ) {
            return "admin";
        }

        if (["1", "user", "reader", "độc giả"].includes(role)) {
            return "user";
        }

        return role;
    }

    function getPageSize() {
        const value = Number(pageSizeSelect?.value);

        return Number.isInteger(value) && value > 0 ? value : 10;
    }

    function getSearchKeyword() {
        return normalizeText(searchInput?.value);
    }

    function getSelectedRole() {
        const role = roleFilter?.value || "all";

        return role === "all" ? "all" : normalizeRole(role);
    }

    function getFilteredUsers() {
        const keyword = getSearchKeyword();
        const role = getSelectedRole();

        return rows.filter(row => {
            const status = normalizeText(row.dataset.status);
            const rowRole = normalizeRole(row.dataset.role);

            const matchesStatus =
                selectedStatus === "all" ||
                status === selectedStatus;

            const matchesRole =
                role === "all" ||
                rowRole === role;

            const matchesKeyword =
                !keyword ||
                normalizeText(row.textContent).includes(keyword);

            return matchesStatus && matchesRole && matchesKeyword;
        });
    }

    function renderUsers() {
        const filteredRows = getFilteredUsers();
        const totalUsers = filteredRows.length;
        const pageSize = getPageSize();
        const totalPages = Math.ceil(totalUsers / pageSize);

        currentPage = Math.min(
            Math.max(currentPage, 1),
            Math.max(totalPages, 1)
        );

        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalUsers);

        rows.forEach(row => {
            row.style.display = "none";
        });

        filteredRows
            .slice(startIndex, endIndex)
            .forEach(row => {
                row.style.display = "";
            });

        if (resultCount) {
            resultCount.textContent = totalUsers === 0
                ? "Đang hiển thị 0 người dùng"
                : `Đang hiển thị ${startIndex + 1}-${endIndex} ` +
                `trong tổng số ${totalUsers} người dùng`;
        }

        if (pageInfo) {
            pageInfo.textContent =
                `Trang ${currentPage} / ${Math.max(totalPages, 1)}`;
        }

        if (prevButton) {
            prevButton.disabled =
                currentPage <= 1 || totalUsers === 0;
        }

        if (nextButton) {
            nextButton.disabled =
                totalUsers === 0 || currentPage >= totalPages;
        }
    }

    prevButton?.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderUsers();
        }
    });

    nextButton?.addEventListener("click", () => {
        const totalPages = Math.ceil(
            getFilteredUsers().length / getPageSize()
        );

        if (currentPage < totalPages) {
            currentPage++;
            renderUsers();
        }
    });

    searchInput?.addEventListener("input", () => {
        currentPage = 1;
        renderUsers();
    });

    roleFilter?.addEventListener("change", () => {
        currentPage = 1;
        renderUsers();
    });

    pageSizeSelect?.addEventListener("change", () => {
        currentPage = 1;
        renderUsers();
    });

    userTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            selectedStatus =
                normalizeText(tab.dataset.status) || "all";

            userTabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            currentPage = 1;
            renderUsers();
        });
    });

    // Đồng bộ tab mặc định với trạng thái lọc.
    if (
        userTabs.length > 0 &&
        !userTabs.some(tab => tab.classList.contains("active"))
    ) {
        const allTab = userTabs.find(
            tab => normalizeText(tab.dataset.status) === "all"
        );

        allTab?.classList.add("active");
    }

    const activeTab = userTabs.find(
        tab => tab.classList.contains("active")
    );

    if (activeTab) {
        selectedStatus =
            normalizeText(activeTab.dataset.status) || "all";
    }

    renderUsers();
}
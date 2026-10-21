// public/js/pages/user-info.js

export function initUserInfo() {
    const userInfoOverlay = document.getElementById("userInfoOverlay");
    const closeUserInfo = document.getElementById("closeUserInfo");
    const closeUserInfoFooter =
        document.getElementById("closeUserInfoFooter");

    if (!userInfoOverlay) {
        console.warn("Không tìm thấy #userInfoOverlay");
        return;
    }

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

    function setUserInfoText(id, value, fallback = "—") {
        const element = document.getElementById(id);

        if (element) {
            element.textContent =
                value !== null &&
                    value !== undefined &&
                    String(value).trim() !== ""
                    ? String(value)
                    : fallback;
        }
    }

    function formatCreatedAt(value) {
        if (!value) return "Chưa có thông tin";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Chưa có thông tin";
        }

        return date.toLocaleDateString("vi-VN");
    }

    function openUserInfoCard(button) {
        const username = button.dataset.username || "";
        const email = button.dataset.email || "";
        const displayName = button.dataset.displayName || "";
        const createdAt = button.dataset.createdAt || "";

        const status = normalizeText(button.dataset.isActive);

        const isActive = status === "active";
        const role = normalizeRole(button.dataset.role || "user");

        const displayText = displayName.trim() || "Chưa đặt tên";
        const statusText = isActive ? "Hoạt động" : "Đã khóa";
        const roleText = role === "admin"
            ? "Quản trị viên"
            : "Độc giả";

        setUserInfoText("userInfoDisplayName", displayText);
        setUserInfoText(
            "userInfoUsername",
            username ? `@${username}` : "—"
        );
        setUserInfoText("userInfoUsernameValue", username);
        setUserInfoText("userInfoEmail", email);
        setUserInfoText("userInfoDisplayNameValue", displayText);
        setUserInfoText(
            "userInfoCreatedAt",
            formatCreatedAt(createdAt)
        );
        setUserInfoText("userInfoStatusValue", statusText);
        setUserInfoText("userInfoRole", roleText);
        setUserInfoText("userInfoStatus", statusText);

        const avatarText = (
            displayName || username || "U"
        ).trim().charAt(0).toLocaleUpperCase("vi-VN");

        setUserInfoText("userInfoAvatar", avatarText, "U");

        const statusElement =
            document.getElementById("userInfoStatus");

        if (statusElement) {
            statusElement.classList.toggle("is-active", isActive);
            statusElement.classList.toggle("is-banned", !isActive);
        }

        userInfoOverlay.hidden = false;
        document.body.classList.add("user-info-open");

        closeUserInfo?.focus();
    }

    function hideUserInfoCard() {
        userInfoOverlay.hidden = true;
        document.body.classList.remove("user-info-open");
    }

    document.addEventListener("click", event => {
        if (!(event.target instanceof Element)) return;

        const viewButton = event.target.closest(
            '[data-user-action="view"]'
        );

        if (viewButton) {
            openUserInfoCard(viewButton);
        }
    });

    closeUserInfo?.addEventListener("click", hideUserInfoCard);
    closeUserInfoFooter?.addEventListener(
        "click",
        hideUserInfoCard
    );

    userInfoOverlay.addEventListener("click", event => {
        if (event.target === userInfoOverlay) {
            hideUserInfoCard();
        }
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            !userInfoOverlay.hidden
        ) {
            hideUserInfoCard();
        }
    });
}
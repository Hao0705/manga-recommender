
import { toast } from "/admin/js/components/notification.js";

export function initUserCreate() {
    const overlay = document.getElementById("addUserOverlay");
    const openButton = document.getElementById("addUserBtn");
    const form = document.getElementById("addUserForm");
    const message = document.getElementById("addUserMessage");
    const saveButton = document.getElementById("saveAddUser");

    // Hiển thị thông báo sau khi trang tải lại.
    const savedMessage = sessionStorage.getItem("userCreateSuccessMessage");

    if (savedMessage) {
        sessionStorage.removeItem("userCreateSuccessMessage");
        toast(savedMessage);
    }

    if (!overlay || !openButton || !form) {
        console.warn("Không tìm thấy form thêm người dùng.");
        return;
    }

    let isSaving = false;

    const field = id => document.getElementById(id);

    function setMessage(text = "", type = "") {
        if (!message) return;

        message.textContent = text;
        message.className = `edit-user-message ${type}`.trim();
    }

    function openForm() {
        if (isSaving) return;

        form.reset();
        setMessage();

        overlay.hidden = false;
        document.body.classList.add("edit-user-open");

        field("addUsername")?.focus();
    }

    function closeForm() {
        if (isSaving) return;

        overlay.hidden = true;
        document.body.classList.remove("edit-user-open");
        form.reset();
        setMessage();
    }

    function setSaving(saving) {
        isSaving = saving;

        if (saveButton) {
            saveButton.disabled = saving;

            const span = saveButton.querySelector("span");
            if (span) {
                span.textContent = saving
                    ? "Đang thêm..."
                    : "Thêm người dùng";
            }
        }
    }

    openButton.addEventListener("click", openForm);

    field("closeAddUser")?.addEventListener("click", closeForm);
    field("cancelAddUser")?.addEventListener("click", closeForm);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeForm();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !overlay.hidden) {
            closeForm();
        }
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (isSaving) return;

        const userData = {
            username: field("addUsername").value.trim(),
            email: field("addEmail").value.trim(),
            password: field("addPassword").value,
            displayName: field("addDisplayName").value.trim(),
            roleId: Number(field("addRole").value),
            isActive: field("addIsActive").value === "true"
        };

        if (!userData.username || !userData.email || !userData.password) {
            setMessage("Vui lòng nhập đầy đủ các trường bắt buộc.", "error");
            return;
        }

        if (userData.username.length > 50) {
            setMessage("Username không được vượt quá 50 ký tự.", "error");
            return;
        }

        if (userData.email.length > 255) {
            setMessage("Email không được vượt quá 255 ký tự.", "error");
            return;
        }

        if (userData.password.length < 8) {
            setMessage("Mật khẩu phải có ít nhất 8 ký tự.", "error");
            return;
        }

        if (userData.displayName.length > 100) {
            setMessage("Tên hiển thị không được vượt quá 100 ký tự.", "error");
            return;
        }

        if (![1, 2].includes(userData.roleId)) {
            setMessage("Vai trò không hợp lệ.", "error");
            return;
        }

        setSaving(true);
        setMessage();

        try {
            const response = await fetch("/admin/api/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Thêm người dùng thất bại."
                );
            }

            sessionStorage.setItem(
                "userCreateSuccessMessage",
                result.message || "Đã thêm người dùng thành công."
            );

            // Không gọi toast ở đây vì trang sẽ được tải lại.
            window.location.reload();
        } catch (error) {
            toast(
                error instanceof Error
                    ? error.message
                    : "Đã xảy ra lỗi khi thêm người dùng."
            );
        } finally {
            setSaving(false);
        }
    });
}

import { toast } from "/admin/js/components/notification.js";

// Hiển thị thông báo đã lưu sau khi tải lại trang.
function showSavedToast() {
    const successMessage = sessionStorage.getItem("userEditSuccessMessage");

    if (successMessage) {
        sessionStorage.removeItem("userEditSuccessMessage");
        toast(successMessage);
    }
}

export function initUserEdit() {
    showSavedToast();
    const overlay = document.getElementById("editUserOverlay");
    const form = document.getElementById("editUserForm");
    const message = document.getElementById("editUserMessage");
    const saveButton = document.getElementById("saveEditUser");

    if (!overlay || !form) {
        console.warn("Không tìm thấy form hoặc overlay chỉnh sửa.");
        return;
    }

    let originalUserData = null;
    let requestVersion = 0;
    let isSaving = false;

    const field = id => document.getElementById(id);

    function setMessage(text = "", type = "") {
        if (!message) return;

        message.textContent = text;
        message.className = `edit-user-message ${type}`.trim();
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString("vi-VN");
    }

    function setSaving(saving) {
        isSaving = saving;

        if (saveButton) {
            saveButton.disabled = saving;

            const span = saveButton.querySelector("span");
            if (span) {
                span.textContent = saving
                    ? "Đang lưu..."
                    : "Lưu thay đổi";
            }
        }
    }

    function closeCard() {
        if (isSaving) return;

        // Vô hiệu hóa kết quả GET của lần mở trước nếu có.
        requestVersion++;

        overlay.hidden = true;
        document.body.classList.remove("edit-user-open");

        form.reset();
        originalUserData = null;
        setMessage();
    }

    async function openCard(userId) {
        if (!userId || isSaving) return;

        const currentRequest = ++requestVersion;

        overlay.hidden = false;
        document.body.classList.add("edit-user-open");

        form.reset();
        originalUserData = null;
        setMessage("Đang tải thông tin người dùng...");

        if (saveButton) saveButton.disabled = true;

        try {
            const response = await fetch(
                `/admin/api/users/${encodeURIComponent(userId)}`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json"
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Không thể tải thông tin người dùng."
                );
            }

            // Bỏ qua kết quả nếu card đã được đóng hoặc mở lại.
            if (
                currentRequest !== requestVersion ||
                overlay.hidden
            ) {
                return;
            }

            const user = result.user;

            if (!user) {
                throw new Error("Không tìm thấy thông tin người dùng.");
            }

            const roleId = Number(user.roleId);

            if (![1, 2].includes(roleId)) {
                throw new Error("ID vai trò người dùng không hợp lệ.");
            }

            originalUserData = {
                id: user.id,
                username: user.username ?? "",
                email: user.email ?? "",
                displayName: user.displayName ?? "",
                isActive: user.isActive === true,
                roleId
            };

            field("editUserId").value = String(user.id);
            field("editUsername").value = originalUserData.username;
            field("editEmail").value = originalUserData.email;
            field("editDisplayName").value =
                originalUserData.displayName;
            field("editCreatedAt").value = formatDate(user.createdAt);
            field("editIsActive").value =
                String(originalUserData.isActive);
            field("editRole").value = String(roleId);

            setMessage();
            field("editUsername").focus();
        } catch (error) {
            if (currentRequest !== requestVersion) return;

            setMessage(
                error.message || "Đã xảy ra lỗi khi tải dữ liệu.",
                "error"
            );
        } finally {
            if (currentRequest === requestVersion && saveButton) {
                saveButton.disabled = false;
            }
        }
    }

    // Bắt sự kiện bằng delegation, nên không cần gắn riêng
    // listener cho từng nút chỉnh sửa trong bảng.
    document.addEventListener("click", event => {
        if (!(event.target instanceof Element)) return;

        const button = event.target.closest(
            '[data-user-action="edit"]'
        );

        if (!button) return;

        openCard(button.dataset.userId);
    });

    field("closeEditUser")?.addEventListener("click", closeCard);
    field("cancelEditUser")?.addEventListener("click", closeCard);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeCard();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !overlay.hidden) {
            closeCard();
        }
    });

    // Gửi thông tin chỉnh sửa lên backend.
    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (isSaving) return;

        if (!originalUserData) {
            setMessage("Chưa tải được dữ liệu người dùng.", "error");
            return;
        }

        const userId = field("editUserId").value;

        const updatedData = {
            username: field("editUsername").value.trim(),
            email: field("editEmail").value.trim(),
            displayName: field("editDisplayName").value.trim(),
            isActive: field("editIsActive").value === "true",
            role: Number(field("editRole").value)
        };

        if (!updatedData.username || !updatedData.email) {
            setMessage("Username và email không được để trống.", "error");
            return;
        }

        if (
            updatedData.username.length > 50 ||
            updatedData.email.length > 255
        ) {
            setMessage(
                "Username hoặc email vượt quá độ dài cho phép.",
                "error"
            );
            return;
        }

        if (updatedData.displayName.length > 100) {
            setMessage(
                "Tên hiển thị không được vượt quá 100 ký tự.",
                "error"
            );
            return;
        }

        if (![1, 2].includes(updatedData.role)) {
            setMessage("Vai trò không hợp lệ.", "error");
            return;
        }

        // Kiểm tra có trường nào thay đổi không.
        const hasChanges =
            updatedData.username !== originalUserData.username ||
            updatedData.email !== originalUserData.email ||
            updatedData.displayName !== originalUserData.displayName ||
            updatedData.isActive !== originalUserData.isActive ||
            updatedData.role !== originalUserData.roleId;

        if (!hasChanges) {
            setMessage("Bạn chưa thay đổi thông tin nào.");
            return;
        }

        setSaving(true);
        setMessage();

        try {
            const response = await fetch(
                `/admin/api/users/${encodeURIComponent(userId)}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify(updatedData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Cập nhật người dùng thất bại."
                );
            }

            const successMessage =
                result.message || "Cập nhật người dùng thành công.";

            // Lưu thông báo để hiển thị sau khi tải lại trang.
            sessionStorage.setItem("userEditSuccessMessage", successMessage);

            // Đóng form chỉnh sửa.
            setSaving(false);
            closeCard();

            // Tải lại trang.
            window.location.reload();
        } catch (error) {
            toast(
                error instanceof Error
                    ? error.message
                    : "Đã xảy ra lỗi khi cập nhật."
            );
        } finally {
            setSaving(false);
        }
    });
}

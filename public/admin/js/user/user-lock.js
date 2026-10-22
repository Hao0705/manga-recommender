import { toast } from "/admin/js/components/notification.js";

export function initUserStatusToggle() {
    // Hiển thị thông báo thành công sau khi tải lại trang.
    const savedMessage = sessionStorage.getItem("userStatusMessage");

    if (savedMessage) {
        sessionStorage.removeItem("userStatusMessage");
        toast(savedMessage);
    }

    document.addEventListener("click", async (event) => {
        if (!(event.target instanceof Element)) return;

        const button = event.target.closest(
            '[data-user-action="toggle-status"]'
        );

        if (!button || button.disabled) return;

        const userId = button.dataset.userId;
        const currentStatus = button.dataset.currentStatus;

        if (!userId || !["active", "banned"].includes(currentStatus)) {
            toast("Thông tin người dùng không hợp lệ.");
            return;
        }

        const isCurrentlyActive = currentStatus === "active";
        const action = isCurrentlyActive ? "khóa" : "mở khóa";

        // Popup xác nhận bằng SweetAlert2.
        const confirmation = await Swal.fire({
            title: `Xác nhận ${action} tài khoản`,
            text: isCurrentlyActive
                ? "Bạn có chắc chắn muốn khóa tài khoản này?"
                : "Bạn có chắc chắn muốn mở khóa tài khoản này?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: isCurrentlyActive
                ? "Khóa tài khoản"
                : "Mở khóa tài khoản",
            cancelButtonText: "Hủy",
            confirmButtonColor: isCurrentlyActive ? "#dc2626" : "#0f766e",
            cancelButtonColor: "#6b7280",
            reverseButtons: true,
            focusCancel: true
        });

        if (!confirmation.isConfirmed) return;

        // Ngăn gửi nhiều yêu cầu khi click liên tục.
        button.disabled = true;

        try {
            const response = await fetch(
                `/admin/api/users/${encodeURIComponent(userId)}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify({
                        isActive: !isCurrentlyActive
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    "Không thể cập nhật trạng thái tài khoản."
                );
            }

            sessionStorage.setItem(
                "userStatusMessage",
                result.message ||
                    (isCurrentlyActive
                        ? "Đã khóa tài khoản thành công."
                        : "Đã mở khóa tài khoản thành công.")
            );

            // Tải lại để EJS hiển thị trạng thái mới từ database.
            window.location.reload();
        } catch (error) {
            await Swal.fire({
                title: "Không thể cập nhật",
                text: error instanceof Error
                    ? error.message
                    : "Đã xảy ra lỗi khi cập nhật trạng thái.",
                icon: "error",
                confirmButtonText: "Đóng",
                confirmButtonColor: "#0f766e"
            });

            button.disabled = false;
        }
    });
}
document.addEventListener("DOMContentLoaded", () => {
    const deleteButtons = document.querySelectorAll(".manga-delete-btn");

    deleteButtons.forEach((button) => {
        button.addEventListener("click", async () => {
            const malId = button.dataset.id;
            const title = button.dataset.title;

            const result = await Swal.fire({
                title: "Xóa truyện tranh?",
                text: `Bạn có chắc chắn muốn xóa truyện "${title}" (ID: ${malId}) không?`,
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Xóa",
                cancelButtonText: "Hủy",
                confirmButtonColor: "#dc2626",
                cancelButtonColor: "#6b7280",
                reverseButtons: true,
                focusCancel: true
            });

            if (!result.isConfirmed) return;

            button.disabled = true;

            try {
                const response = await fetch(
                    `/admin/manga/${encodeURIComponent(malId)}`,
                    {
                        method: "DELETE",
                        headers: {
                            Accept: "application/json"
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Không thể xóa truyện tranh."
                    );
                }

                await Swal.fire({
                    title: "Đã xóa!",
                    text: `Truyện "${title}" đã được xóa thành công.`,
                    icon: "success",
                    confirmButtonText: "Đóng",
                    confirmButtonColor: "#0f766e"
                });

                window.location.reload();
            } catch (error) {
                await Swal.fire({
                    title: "Đã xảy ra lỗi!",
                    text: error.message || "Đã xảy ra lỗi trong quá trình xóa truyện.",
                    icon: "error",
                    confirmButtonText: "Đóng",
                    confirmButtonColor: "#0f766e"
                });

                button.disabled = false;
            }
        });
    });
});
document.addEventListener("DOMContentLoaded", () => {
    const deleteButtons = document.querySelectorAll(
        ".manga-delete-btn"
    );

    deleteButtons.forEach((button) => {
        button.addEventListener("click", async () => {
            const malId = button.dataset.id;
            const title = button.dataset.title;

            const confirmed = window.confirm(
                `Bạn có chắc muốn xóa manga "${title}" (ID: ${malId})?`
            );

            if (!confirmed) return;

            button.disabled = true;

            try {
                const response = await fetch(
                    `/admin/manga/${encodeURIComponent(malId)}`,
                    {
                        method: "DELETE",
                        headers: {
                            Accept: "application/json",
                        },
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Không thể xóa manga."
                    );
                }

                window.location.reload();
            } catch (error) {
                window.alert(
                    error.message || "Đã xảy ra lỗi khi xóa."
                );
                button.disabled = false;
            }
        });
    });

});

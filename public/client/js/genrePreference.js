
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("genre-preference-form");
    const checkboxes = document.querySelectorAll('input[name="genreIds"]');

    const selectedCount = document.getElementById("selected-count");
    const errorMessage = document.getElementById("genre-error");
    const submitButton = document.getElementById("submit-genre");

    const authModal = document.getElementById('authModal');
    const authModalMessage = document.getElementById('authModalMessage');
    const authModalConfirm = document.getElementById('authModalConfirm');

    const showAuthModal = (message, redirectUrl) => {
        authModalMessage.textContent = message;
        authModal.classList.add('show');

        authModalConfirm.onclick = () => {
            window.location.href = redirectUrl;
        };
    };

    // =========================
    // CẬP NHẬT SỐ LƯỢNG ĐÃ CHỌN
    // =========================
    const updateSelectedCount = () => {

        const selectedGenres = document.querySelectorAll(
            'input[name="genreIds"]:checked'
        );

        selectedCount.textContent =
            `Đã chọn: ${selectedGenres.length}`;

    };

    // =========================
    // XỬ LÝ CHỌN THỂ LOẠI
    // =========================
    checkboxes.forEach((checkbox) => {

        checkbox.addEventListener("change", () => {

            const card = checkbox.closest(".genre-card");

            card.classList.toggle(
                "selected",
                checkbox.checked
            );

            updateSelectedCount();

            errorMessage.textContent = "";

        });

    });

    // =========================
    // GỬI FORM
    // =========================
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const selectedGenres = [
            ...document.querySelectorAll(
                'input[name="genreIds"]:checked'
            )
        ];

        const genreIds = selectedGenres.map(
            (checkbox) => checkbox.value
        );

        // Kiểm tra lựa chọn
        if (genreIds.length === 0) {

            errorMessage.textContent =
                "Vui lòng chọn ít nhất một thể loại.";

            return;
        }

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Đang lưu...";

            errorMessage.textContent = "";

            const response = await fetch(
                "/client/genre-preferences",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        genreIds
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {

                errorMessage.textContent = result.message;

                if (result.redirectUrl) {
                    window.location.href = result.redirectUrl;
                    return;
                }

                return;
            }

            // Lưu thành công
            showAuthModal(
                result.message || "Lưu sở thích thành công.",
                result.redirectUrl || "/"
            );

        } catch (error) {

            console.error(
                "Save genre preferences error:",
                error
            );

            errorMessage.textContent =
                "Đã xảy ra lỗi. Vui lòng thử lại.";

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Xác nhận sở thích";

        }

    });

});

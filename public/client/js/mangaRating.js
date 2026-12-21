
document.addEventListener("DOMContentLoaded", () => {

    const reviewForm = document.getElementById("review-form");
    const reviewInput = document.getElementById("review-input");
    const ratingInput = document.getElementById("review-rating");

    const reviewList = document.getElementById("review-list");
    const reviewListCount = document.getElementById("review-list-count");
    const reviewCount = document.getElementById("review-count");
    const summaryCount = document.getElementById("review-summary-count");

    if (
        !reviewForm ||
        !reviewInput ||
        !ratingInput ||
        !reviewList
    ) return;

    const mangaId =
        document.getElementById("comment-form")?.dataset.mangaId ||
        document.getElementById("manga-favorite-btn")?.dataset.mangaId;

    if (!mangaId) return;


    // =========================
    // 1. STAR PICKER
    // =========================
    const starButtons = document.querySelectorAll(".review-star-btn");
    const ratingLabel = document.getElementById("selected-rating-label");

    let selectedRating = 0;

    // Hiển thị trạng thái các ngôi sao
    function renderStars(rating) {

        starButtons.forEach((button) => {

            const star = Number(button.dataset.star);
            const isActive = star <= rating;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-checked",
                String(star === rating)
            );
        });

        if (ratingLabel) {
            ratingLabel.textContent = rating
                ? `${rating}/5 sao`
                : "Chưa chọn sao";
        }
    }

    // Xử lý khi di chuột vào ngôi sao
    starButtons.forEach((button) => {

        button.addEventListener("mouseenter", () => {
            const rating = Number(button.dataset.star);

            renderStars(rating);
        });

        // Xử lý khi nhấn chọn ngôi sao
        button.addEventListener("click", () => {

            selectedRating = Number(button.dataset.star);

            // Lưu số sao vào input hidden
            ratingInput.value = String(selectedRating);

            renderStars(selectedRating);
        });
    });

    // Khi di chuột ra ngoài, khôi phục số sao đã chọn
    const starPicker = document.querySelector(".review-star-picker");

    if (starPicker) {
        starPicker.addEventListener("mouseleave", () => {
            renderStars(selectedRating);
        });
    }

    // =========================
    // 1. GỬI ĐÁNH GIÁ
    // =========================
    reviewForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const rating = Number(ratingInput.value);
        const content = reviewInput.value.trim();

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            alert("Vui lòng chọn số sao đánh giá.");
            return;
        }

        if (!content) {
            reviewInput.focus();
            return;
        }

        const submitButton = reviewForm.querySelector(
            'button[type="submit"]'
        );

        try {
            if (submitButton) {
                submitButton.disabled = true;
            }

            const response = await fetch(
                `/client/manga/${mangaId}/ratings`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        rating,
                        content
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                alert(result.message || "Không thể gửi đánh giá.");
                return;
            }

            // Hiển thị hoặc cập nhật đánh giá
            renderRating(result.rating);

            // Cập nhật số lượng đánh giá
            updateRatingCount();

            // Ghi nhận hành vi đánh giá
            await recordRatingInteraction();

            // Reset form
            reviewInput.value = "";
            ratingInput.value = "";

            // Reset giao diện chọn sao
            document.querySelectorAll(".review-star-btn").forEach((button) => {
                button.classList.remove("active");
                button.setAttribute("aria-checked", "false");
            });

            const ratingLabel = document.getElementById(
                "selected-rating-label"
            );

            if (ratingLabel) {
                ratingLabel.textContent = "Chưa chọn sao";
            }

        } catch (error) {
            console.error("Lỗi khi gửi đánh giá:", error);
            alert("Đã xảy ra lỗi khi gửi đánh giá.");
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });

    // =========================
    // 2. HIỂN THỊ / CẬP NHẬT ĐÁNH GIÁ
    // =========================
    function renderRating(review) {

        const emptyMessage = document.getElementById("review-empty");

        if (emptyMessage) {
            emptyMessage.remove();
        }

        const displayName =
            review.user.displayName || review.user.username;

        const article = document.createElement("article");

        article.className = "community-item review-item";
        article.dataset.userId = review.user.id;

        // Avatar
        const avatar = document.createElement("div");

        avatar.className = "community-avatar";
        avatar.textContent = displayName.charAt(0).toUpperCase();

        // Body
        const body = document.createElement("div");

        body.className = "community-item-body";

        // Thông tin người dùng
        const top = document.createElement("div");

        top.className = "community-item-top";

        const name = document.createElement("strong");

        name.className = "community-user-name";
        name.textContent = displayName;

        const date = document.createElement("span");

        date.className = "community-date";
        date.textContent = new Date(review.updatedAt).toLocaleString("vi-VN");

        top.append(name, date);

        // Số sao đánh giá
        const starsContainer = document.createElement("div");

        starsContainer.className = "community-review-stars";

        starsContainer.setAttribute(
            "aria-label",
            `${review.rating} trên 5 sao`
        );

        for (let star = 1; star <= 5; star++) {

            const icon = document.createElement("i");

            icon.className = star <= review.rating
                ? "fa-solid fa-star filled"
                : "fa-solid fa-star empty";

            starsContainer.appendChild(icon);
        }

        const ratingText = document.createElement("strong");

        ratingText.textContent = `${review.rating}/5`;

        starsContainer.appendChild(ratingText);

        // Nội dung nhận xét
        const content = document.createElement("p");

        content.className = "community-item-content";
        content.textContent = review.content || "";

        body.append(top, starsContainer, content);

        article.append(avatar, body);

        // Kiểm tra đánh giá cũ của người dùng
        const oldRating = reviewList.querySelector(
            `.review-item[data-user-id="${review.user.id}"]`
        );

        if (oldRating) {
            oldRating.replaceWith(article);
        } else {
            reviewList.prepend(article);
        }
    }

    // =========================
    // 3. CẬP NHẬT SỐ LƯỢNG ĐÁNH GIÁ
    // =========================
    function updateRatingCount() {

        const total = reviewList.querySelectorAll(
            ".review-item"
        ).length;

        if (summaryCount) {
            summaryCount.textContent = `${total} đánh giá`;
        }

        if (reviewCount) {
            reviewCount.textContent = total;
        }

        if (reviewListCount) {
            reviewListCount.textContent = `${total} đánh giá`;
        }
    }

    // =========================
    // 4. GHI NHẬN HÀNH VI ĐÁNH GIÁ
    // =========================
    async function recordRatingInteraction() {

        try {
            const response = await fetch(
                `/client/manga/${mangaId}/interaction`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        eventType: "RATE"
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                console.error(
                    "Không thể ghi nhận hành vi đánh giá:",
                    result.message
                );
            }

        } catch (error) {
            console.error(
                "Lỗi khi ghi nhận tương tác đánh giá:",
                error
            );
        }
    }

});

document.addEventListener("DOMContentLoaded", () => {

    const commentForm = document.getElementById("comment-form");
    const commentInput = document.getElementById("comment-input");
    const commentList = document.getElementById("comment-list");
    const commentCount = document.getElementById("comment-count");
    const commentListCount = document.getElementById("comment-list-count");
    const commentMessage = document.getElementById("comment-message");


    if (!commentForm || !commentInput || !commentList) return;

    // Lấy mangaId từ form
    const mangaId = commentForm.dataset.mangaId;

    // Xử lý submit
    commentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const content = commentInput.value.trim();

        if (!content) {
            commentMessage.textContent = "Vui lòng nhập nội dung bình luận.";
            commentInput.focus();
            return;
        }
        // Gửi bình luận đến server
        try {
            const submitButton = commentForm.querySelector('button[type="submit"]');

            if (submitButton) submitButton.disabled = true;

            commentMessage.textContent = "Đang gửi bình luận...";

            const response = await fetch(
                `/client/manga/${mangaId}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ content })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                commentMessage.textContent =
                    result.message || "Không thể đăng bình luận.";
                return;
            }

            // Hiển thị bình luận mới
            renderComment(result.comment);
            // Ghi nhận hành vi bình luận của người dùng
            try {
                const interactionResponse = await fetch(
                    `/client/manga/${mangaId}/interaction`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            eventType: "COMMENT"
                        })
                    }
                );

                const interactionResult = await interactionResponse.json();

                if (!interactionResponse.ok || !interactionResult.success) {
                    console.error(
                        "Không thể ghi nhận hành vi bình luận:",
                        interactionResult.message
                    );
                }

            } catch (error) {
                console.error(
                    "Lỗi khi ghi nhận hành vi bình luận:",
                    error
                );
            }

            // Xóa nội dung sau khi gửi thành công
            commentInput.value = "";
            commentMessage.textContent = result.message;

        } catch (error) {
            console.error("Lỗi khi gửi bình luận:", error);
            commentMessage.textContent = "Đã xảy ra lỗi khi gửi bình luận.";
        } finally {
            const submitButton = commentForm.querySelector('button[type="submit"]');

            if (submitButton) submitButton.disabled = false;
        }
        // 
    });

    // Hiển thị bình luận mới
    function renderComment(comment) {

        // Xóa thông báo chưa có bình luận
        const emptyMessage = document.getElementById("comment-empty");

        if (emptyMessage) {
            emptyMessage.remove();
        }

        const displayName =
            comment.user.displayName || comment.user.username;

        const initial = displayName.charAt(0).toUpperCase();

        // Tạo article
        const article = document.createElement("article");
        article.className = "community-item";

        // Avatar
        const avatar = document.createElement("div");
        avatar.className = "community-avatar";
        avatar.textContent = initial;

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
        date.textContent = new Date(comment.createdAt).toLocaleString("vi-VN");

        top.append(name, date);

        // Nội dung bình luận
        const content = document.createElement("p");
        content.className = "community-item-content";
        content.textContent = comment.content;

        body.append(top, content);
        article.append(avatar, body);

        // Đưa bình luận mới lên đầu
        commentList.prepend(article);

        // Cập nhật số lượng bình luận
        if (commentCount && commentListCount) {
            const currentCount = Number(commentCount.textContent) || 0;

            commentCount.textContent = currentCount + 1;
            commentListCount.textContent = `${currentCount + 1} bình luận`;
        }
    }

});

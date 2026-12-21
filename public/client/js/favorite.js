document.addEventListener('DOMContentLoaded', () => {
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

    // Xử lý nút yêu thích
    document.querySelectorAll('.favorite-button').forEach((button) => {

        button.addEventListener('click', async (event) => {
            event.preventDefault();
            event.stopPropagation();

            const mangaId = button.dataset.mangaId;

            if (!mangaId || button.disabled) return;

            try {
                button.disabled = true;

                // Bước 1: Cập nhật trạng thái yêu thích
                const response = await fetch(
                    `/client/favorites/${mangaId}/toggle`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    }
                );

                const result = await response.json();

                if (response.status === 401) {
                    showAuthModal(result.message, result.redirectUrl);
                    return;
                }

                if (!response.ok || !result.success) {
                    alert(result.message || 'Có lỗi xảy ra.');
                    return;
                }

                // Bước 2: Cập nhật trạng thái nút
                button.classList.toggle(
                    'is-favorite',
                    result.isFavorite
                );

                button.innerHTML = result.isFavorite
                    ? '<i class="fa-solid fa-heart"></i>'
                    : '<i class="fa-regular fa-heart"></i>';

                button.setAttribute(
                    'aria-label',
                    result.isFavorite
                        ? 'Xóa khỏi yêu thích'
                        : 'Thêm vào yêu thích'
                );

                // Bước 3: Ghi nhận lịch sử tương tác
                try {
                    const interactionResponse = await fetch(
                        `/client/manga/${mangaId}/interaction`,
                        {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                eventType: result.isFavorite
                                    ? 'FAVORITE'
                                    : 'UNFAVORITE'
                            })
                        }
                    );

                    const interactionResult = await interactionResponse.json();

                    if (
                        !interactionResponse.ok ||
                        !interactionResult.success
                    ) {
                        console.error(
                            'Không thể ghi nhận lịch sử tương tác:',
                            interactionResult.message
                        );
                    }

                } catch (error) {
                    console.error(
                        'Lỗi khi ghi nhận lịch sử tương tác:',
                        error
                    );
                }

            } catch (error) {
                console.error(error);
                alert('Không thể kết nối đến máy chủ.');

            } finally {
                button.disabled = false;
            }
        });

    });
});
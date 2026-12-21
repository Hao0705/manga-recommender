(() => {
    // =========================
    // 1. COMMUNITY TABS
    // =========================
    const tabs = document.querySelectorAll('.community-tab');
    const panels = document.querySelectorAll('.community-panel');

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;

            tabs.forEach((item) => {
                const isActive = item === tab;

                item.classList.toggle('active', isActive);
                item.setAttribute('aria-selected', String(isActive));
            });

            panels.forEach((panel) => {
                const isActive = panel.id === `panel-${target}`;

                panel.classList.toggle('active', isActive);
                panel.hidden = !isActive;
            });
        });
    });

    // =========================
    // 2. LIKE COMMENTS
    // =========================
    document.addEventListener('click', (event) => {
        const button = event.target.closest('.community-like-btn');

        if (!button) return;

        const liked = button.classList.toggle('liked');

        const icon = button.querySelector('i');
        const label = button.querySelector('span:not(.like-count)');
        const countElement = button.querySelector('.like-count');

        if (icon) {
            icon.className = liked
                ? 'fa-solid fa-heart'
                : 'fa-regular fa-heart';
        }

        if (label) {
            label.textContent = liked ? 'Đã thích' : 'Thích';
        }

        if (countElement) {
            const count = Number(countElement.textContent) || 0;

            countElement.textContent = Math.max(
                0,
                count + (liked ? 1 : -1)
            );
        }
    });

    // =========================
    // 3. DEMO CHAPTER BUTTONS
    // =========================
    document.querySelectorAll('.chapter-read-btn').forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();

            const chapter = button.dataset.chapter;

            alert(
                `Chương ${chapter} hiện là dữ liệu minh họa. ` +
                'Bạn có thể kết nối chức năng đọc truyện sau.'
            );
        });
    });

    // =========================
    // 4. SCROLL TO MANGA COMMUNITY
    // =========================
    const readMangaButton = document.getElementById('read-manga-btn');
    const mangaCommunity = document.getElementById('manga-community');

    if (readMangaButton && mangaCommunity) {
        readMangaButton.addEventListener('click', () => {
            mangaCommunity.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    }

    // =========================
    // 5. RECORD VIEW INTERACTION
    // =========================
    if (readMangaButton) {
        readMangaButton.addEventListener('click', async () => {
            const mangaId = readMangaButton.dataset.mangaId;

            if (!mangaId) return;

            try {
                const response = await fetch(
                    `/client/manga/${mangaId}/interaction`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            eventType: 'VIEW'
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    console.error(
                        'Không thể ghi nhận hành vi:',
                        result.message
                    );
                }

            } catch (error) {
                console.error(
                    'Lỗi khi ghi nhận hành vi:',
                    error
                );
            }
        });
    }

    // =========================
    // 6. FAVORITE MANGA
    // =========================
    const favoriteButton = document.getElementById('manga-favorite-btn');
    // Modal yêu cầu đăng nhập
    const authModal = document.getElementById('authModal');
    const authModalMessage = document.getElementById('authModalMessage');
    const authModalConfirm = document.getElementById('authModalConfirm');

    const showAuthModal = (message, redirectUrl) => {
        authModalMessage.textContent = message;
        authModal.classList.add('show');

        authModalConfirm.onclick = () => {
            window.location.href = redirectUrl || '/auth';
        };
    };
    // Xử lý nút yêu thích
    if (favoriteButton) {
        favoriteButton.addEventListener('click', async () => {
            const mangaId = favoriteButton.dataset.mangaId;

            if (!mangaId) return;

            try {
                favoriteButton.disabled = true;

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

                // Người dùng chưa đăng nhập
                if (response.status === 401) {
                    showAuthModal(
                        result.message || 'Vui lòng đăng nhập.',
                        result.redirectUrl || '/auth'
                    );
                    return;
                }

                if (!response.ok || !result.success) {
                    alert(
                        result.message ||
                        'Không thể cập nhật yêu thích.'
                    );
                    return;
                }

                const isFavorite = result.isFavorite;

                // Cập nhật trạng thái giao diện
                favoriteButton.setAttribute(
                    'aria-pressed',
                    String(isFavorite)
                );

                favoriteButton.classList.toggle(
                    'is-favorite',
                    isFavorite
                );

                favoriteButton.innerHTML = isFavorite
                    ? '<i class="fa-solid fa-heart"></i><span>Đã yêu thích</span>'
                    : '<i class="fa-regular fa-heart"></i><span>Yêu thích</span>';

                // Ghi nhận lịch sử tương tác
                try {
                    const interactionResponse = await fetch(
                        `/client/manga/${mangaId}/interaction`,
                        {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                eventType: isFavorite
                                    ? 'FAVORITE'
                                    : 'UNFAVORITE'
                            })
                        }
                    );

                    const interactionResult =
                        await interactionResponse.json();

                    if (
                        !interactionResponse.ok ||
                        !interactionResult.success
                    ) {
                        console.error(
                            'Không thể ghi nhận lịch sử yêu thích:',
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
                console.error('Favorite error:', error);
                alert('Đã xảy ra lỗi khi cập nhật yêu thích.');

            } finally {
                favoriteButton.disabled = false;
            }
        });
    }


    // =========================
    // 7. SHARE MANGA
    // =========================
    const shareButton = document.getElementById('manga-share-btn');

    if (shareButton) {
        shareButton.addEventListener('click', async () => {
            try {
                if (navigator.share) {
                    await navigator.share({
                        title: document.title,
                        url: window.location.href
                    });

                } else if (navigator.clipboard) {
                    await navigator.clipboard.writeText(
                        window.location.href
                    );

                    shareButton.innerHTML =
                        '<i class="fa-solid fa-check"></i><span>Đã sao chép</span>';

                } else {
                    window.prompt(
                        'Sao chép đường dẫn truyện:',
                        window.location.href
                    );
                }

            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error(
                        'Không thể chia sẻ truyện:',
                        error
                    );
                }
            }
        });
    }

})();

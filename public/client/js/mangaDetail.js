(() => {
    // ---------- Tabs ----------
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

    // ---------- Helpers ----------
    const escapeText = (value) => String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');

    const updateCount = (listId, countId, label) => {
        const list = document.getElementById(listId);
        const count = document.getElementById(countId);

        if (!list || !count) return;

        const total = list.querySelectorAll('.community-item').length;
        count.textContent = `${total} ${label}`;

        if (label === 'bình luận') {
            const tabCount = document.getElementById('comment-count');
            if (tabCount) tabCount.textContent = total;
        }

        if (label === 'đánh giá') {
            const tabCount = document.getElementById('review-count');
            if (tabCount) tabCount.textContent = total;

            const summaryCount = document.getElementById('review-summary-count');
            if (summaryCount) {
                summaryCount.textContent = `${total} đánh giá mẫu`;
            }
        }
    };

    // ---------- Comments ----------
    const commentForm = document.getElementById('comment-form');
    const commentInput = document.getElementById('comment-input');
    const commentList = document.getElementById('comment-list');

    if (commentForm && commentInput && commentList) {
        commentForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const content = commentInput.value.trim();
            if (!content) {
                commentInput.focus();
                return;
            }

            const article = document.createElement('article');
            article.className = 'community-item';

            // Demo only: người dùng chưa đăng nhập/backend chưa được kết nối.
            article.innerHTML = `
                <div class="community-avatar">B</div>
                <div class="community-item-body">
                    <div class="community-item-top">
                        <strong class="community-user-name">Bạn</strong>
                        <span class="community-date">Vừa xong</span>
                    </div>
                    <p class="community-item-content">${escapeText(content)}</p>
                    <button type="button" class="community-like-btn">
                        <i class="fa-regular fa-heart"></i>
                        <span>Thích</span>
                        <span class="like-count">0</span>
                    </button>
                </div>
            `;

            commentList.prepend(article);
            commentInput.value = '';
            updateCount('comment-list', 'comment-list-count', 'bình luận');
        });
    }

    // ---------- Star picker ----------
    const starButtons = document.querySelectorAll('.review-star-btn');
    const ratingInput = document.getElementById('review-rating');
    const ratingLabel = document.getElementById('selected-rating-label');

    let selectedRating = 0;

    const renderStars = (rating) => {
        starButtons.forEach((button) => {
            const star = Number(button.dataset.star);
            const active = star <= rating;

            button.classList.toggle('active', active);
            button.setAttribute('aria-checked', String(star === rating));
        });

        if (ratingLabel) {
            ratingLabel.textContent = rating
                ? `${rating}/5 sao`
                : 'Chưa chọn sao';
        }
    };

    starButtons.forEach((button) => {
        button.addEventListener('mouseenter', () => {
            renderStars(Number(button.dataset.star));
        });

        button.addEventListener('click', () => {
            selectedRating = Number(button.dataset.star);

            if (ratingInput) {
                ratingInput.value = String(selectedRating);
            }

            renderStars(selectedRating);
        });
    });

    const starPicker = document.querySelector('.review-star-picker');

    if (starPicker) {
        starPicker.addEventListener('mouseleave', () => {
            renderStars(selectedRating);
        });
    }

    // ---------- Submit review ----------
    const reviewForm = document.getElementById('review-form');
    const reviewInput = document.getElementById('review-input');
    const reviewList = document.getElementById('review-list');

    if (reviewForm && reviewInput && reviewList) {
        reviewForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const content = reviewInput.value.trim();

            if (!selectedRating) {
                alert('Vui lòng chọn số sao trước khi gửi đánh giá.');
                return;
            }

            if (!content) {
                reviewInput.focus();
                return;
            }

            const starsHtml = Array.from({ length: 5 }, (_, index) => {
                const filled = index < selectedRating;
                return `<i class="fa-solid fa-star ${filled ? 'filled' : 'empty'}"></i>`;
            }).join('');

            const article = document.createElement('article');
            article.className = 'community-item review-item';

            article.innerHTML = `
                <div class="community-avatar">B</div>
                <div class="community-item-body">
                    <div class="community-item-top">
                        <strong class="community-user-name">Bạn</strong>
                        <span class="community-date">Vừa xong</span>
                    </div>
                    <div class="community-review-stars"
                         aria-label="${selectedRating} trên 5 sao">
                        ${starsHtml}
                        <strong>${selectedRating}/5</strong>
                    </div>
                    <p class="community-item-content">${escapeText(content)}</p>
                </div>
            `;

            reviewList.prepend(article);

            reviewInput.value = '';
            selectedRating = 0;

            if (ratingInput) ratingInput.value = '';
            renderStars(0);

            updateCount('review-list', 'review-list-count', 'đánh giá');
        });
    }

    // ---------- Like comments ----------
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

        if (label) label.textContent = liked ? 'Đã thích' : 'Thích';

        if (countElement) {
            const count = Number(countElement.textContent) || 0;
            countElement.textContent = Math.max(0, count + (liked ? 1 : -1));
        }
    });

    // ---------- Demo chapter buttons ----------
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

    // ---------- Scroll to manga community ----------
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

    readMangaButton?.addEventListener("click", async () => {
        const mangaId = readMangaButton.dataset.mangaId;

        try {
            const response = await fetch(
                `/client/manga/${mangaId}/interaction`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        eventType: "VIEW"
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                console.error("Không thể ghi nhận hành vi:", result.message);
            }

        } catch (error) {
            console.error("Lỗi khi ghi nhận hành vi:", error);
        }
    });

    // ---------- Favorite manga ----------
    const favoriteButton = document.getElementById('manga-favorite-btn');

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

                console.log('HTTP Status:', response.status);
                console.log('Response OK:', response.ok);
                console.log('Server result:', result);
                console.log('Result success:', result.success);
                if (!response.ok || !result.success) {
                    alert(result.message || 'Không thể cập nhật yêu thích.');
                    return;
                }

                const isFavorite = result.isFavorite;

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

            } catch (error) {
                console.error('Favorite error:', error);
                alert('Đã xảy ra lỗi khi cập nhật yêu thích. 1');
            } finally {
                favoriteButton.disabled = false;
            }
        });
    }

    // ---------- Share manga ----------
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
                    console.error('Không thể chia sẻ truyện:', error);
                }
            }
        });
    }
})();

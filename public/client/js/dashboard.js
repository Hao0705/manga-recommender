document.addEventListener('DOMContentLoaded', () => {
    // Xử lý nút yêu thích
    document.querySelectorAll('.favorite-button').forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();

            button.classList.toggle('is-favorite');

            button.innerHTML = button.classList.contains('is-favorite')
                ? '<i class="fa-solid fa-heart"></i>'
                : '<i class="fa-regular fa-heart"></i>';
        });
    });

    // Xử lý menu trên thiết bị di động
    document.querySelector('.mobile-menu')?.addEventListener('click', () => {
        document.querySelector('.sidebar')?.classList.toggle('sidebar-open');
    });
});
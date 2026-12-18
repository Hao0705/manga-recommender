document.addEventListener('DOMContentLoaded', () => {
    // Menu trên thiết bị di động
    document.querySelector('.mobile-menu')?.addEventListener('click', () => {
        document.querySelector('.sidebar')?.classList.toggle('sidebar-open');
    });

});

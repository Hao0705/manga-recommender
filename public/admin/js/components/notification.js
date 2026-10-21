export function toast (message) {
    const toastElement = $("#toast");
    const toastText = $("#toastText");

    if (!toastElement || !toastText) {
        console.log(message);
        return;
    }

    toastText.textContent = message;
    toastElement.classList.add("show");

    // Xóa bộ đếm thời gian trước đó
    window.clearTimeout(toast.timeout);

    // Tự động ẩn thông báo sau 2.6 giây
    toast.timeout = window.setTimeout(() => {
        toastElement.classList.remove("show");
    }, 2600);
};

document.addEventListener("DOMContentLoaded", () => {
    const logoutButton = document.querySelector(".btn-logout");
    // Đăng xuất 
    logoutButton.addEventListener("click", async () => {
        try {
            const response = await fetch("/logout", {
                method: "POST"
            });

            const result = await response.json();

            if (response.ok && result.success) {
                window.location.href = result.redirect;
            } else {
                alert(result.message || "Đăng xuất thất bại!");
            }

        } catch (error) {
            console.error("Logout error:", error);
            alert("Đã xảy ra lỗi khi đăng xuất!");
        }
    });
});
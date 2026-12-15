
document.addEventListener("DOMContentLoaded", () => {
    const tabs = document.querySelectorAll("[data-tab]");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    // Chuyển đổi form đăng nhập và đăng ký
    function switchTab(tabName) {
        loginForm.classList.toggle("hidden", tabName !== "login");
        registerForm.classList.toggle("hidden", tabName !== "register");

        document.querySelectorAll(".tab-btn").forEach(tab => {
            tab.classList.toggle(
                "active",
                tab.dataset.tab === tabName
            );
        });

        clearMessages();
    }

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            switchTab(tab.dataset.tab);
        });
    });

    function clearMessages() {
        document.querySelectorAll(".form-message").forEach(element => {
            element.textContent = "";
            element.className = "form-message";
        });

        document.querySelectorAll(".field-error").forEach(element => {
            element.textContent = "";
        });
    }

    // Hiện / ẩn mật khẩu
    document.querySelectorAll(".toggle-password").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(button.dataset.target);
            const icon = button.querySelector("i");

            const isPassword = input.type === "password";

            input.type = isPassword ? "text" : "password";

            icon.classList.toggle("fa-eye", !isPassword);
            icon.classList.toggle("fa-eye-slash", isPassword);
        });
    });

    // Hiển thị thông báo
    function showMessage(element, message, type = "error") {
        element.textContent = message;
        element.className = `form-message ${type}`;
    }

    // Hiển thị lỗi theo từng trường dữ liệu
    function showFieldErrors(form, errors = {}) {
        Object.entries(errors).forEach(([field, messages]) => {
            const errorElement = form.querySelector(
                `[data-error="${field}"]`
            );

            if (errorElement) {
                errorElement.textContent = Array.isArray(messages)
                    ? messages[0]
                    : messages;
            }
        });
    }

    // Chuyển dữ liệu FormData thành object
    function getFormData(form) {
        const formData = new FormData(form);
        return Object.fromEntries(formData.entries());
    }

    // Gửi request đến server
    async function submitForm(form, url, messageElement, submitCallback) {
        clearMessages();

        const button = form.querySelector(".submit-btn");
        button.disabled = true;
        button.textContent = "Đang xử lý...";

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(submitCallback())
            });

            const result = await response.json();

            if (!response.ok) {
                if (result.errors) {
                    showFieldErrors(form, result.errors);
                }

                showMessage(
                    messageElement,
                    result.message || "Đã xảy ra lỗi."
                );

                return false;
            }

            return result;

        } catch (error) {
            showMessage(
                messageElement,
                "Không thể kết nối đến máy chủ. Vui lòng thử lại."
            );

            return false;

        } finally {
            button.disabled = false;
            button.textContent = form === loginForm
                ? "Đăng nhập"
                : "Đăng ký";
        }
    }

    // ĐĂNG NHẬP
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const messageElement = document.getElementById("loginMessage");
        const data = getFormData(loginForm);

        const result = await submitForm(
            loginForm,
            "/login",
            messageElement,
            () => ({
                identifier: data.identifier,
                password: data.password,
                rememberMe: loginForm.elements.rememberMe.checked
            })
        );

        if (result) {
            showMessage(
                messageElement,
                result.message || "Đăng nhập thành công!",
                "success"
            );

            window.location.href = result.redirect || "/client";
        }
    });

    // ĐĂNG KÝ
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        const messageElement = document.getElementById("registerMessage");
        const data = getFormData(registerForm);

        const result = await submitForm(
            registerForm,
            "/register",
            messageElement,
            () => ({
                username: data.username,
                email: data.email,
                displayName: data.displayName,
                password: data.password,
                confirmPassword: data.confirmPassword
            })
        );

        if (result) {
            registerForm.reset();

            showMessage(
                messageElement,
                result.message || "Đăng ký thành công!",
                "success"
            );

            setTimeout(() => {
                switchTab("login");
            }, 1200);
        }
    });
});

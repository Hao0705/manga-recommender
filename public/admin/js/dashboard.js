
// ==================================================
// 1. HÀM TIỆN ÍCH
// ==================================================

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) => document.querySelectorAll(selector);


// ==================================================
// 2. THÔNG BÁO TOAST
// ==================================================

const toast = (message) => {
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


// ==================================================
// 3. BIỂU ĐỒ LƯỢT ĐỌC
// ==================================================

let readingChart = null;

const readingCanvas = $("#readingChart");

if (readingCanvas && typeof Chart !== "undefined") {
    readingChart = new Chart(readingCanvas, {
        type: "line",

        data: {
            labels: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],

            datasets: [
                {
                    label: "Lượt đọc",

                    data: [
                        18500,
                        22400,
                        19800,
                        28600,
                        25700,
                        34800,
                        31900
                    ],

                    borderColor: "#7968f8",

                    backgroundColor: (context) => {
                        const chart = context.chart;
                        const { ctx, chartArea } = chart;

                        // Chart.js chưa tính toán xong vùng biểu đồ
                        if (!chartArea) {
                            return "rgba(121, 104, 248, 0.10)";
                        }

                        // Tạo màu chuyển dần từ trên xuống dưới
                        const gradient = ctx.createLinearGradient(
                            0,
                            chartArea.top,
                            0,
                            chartArea.bottom
                        );

                        gradient.addColorStop(
                            0,
                            "rgba(121, 104, 248, 0.22)"
                        );

                        gradient.addColorStop(
                            1,
                            "rgba(121, 104, 248, 0)"
                        );

                        return gradient;
                    },

                    fill: true,
                    tension: 0.4,
                    borderWidth: 2.5,

                    pointRadius: 3,
                    pointHoverRadius: 5,

                    pointBackgroundColor: "#fff",
                    pointBorderColor: "#7968f8",
                    pointBorderWidth: 2
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    displayColors: false,
                    backgroundColor: "#202538",
                    padding: 10,

                    callbacks: {
                        label: (context) => {
                            const value = context.parsed.y;

                            return `${value.toLocaleString("vi-VN")} lượt đọc`;
                        }
                    }
                }
            },

            scales: {
                x: {
                    grid: {
                        display: false
                    },

                    border: {
                        display: false
                    },

                    ticks: {
                        color: "#a0a4b2",

                        font: {
                            family: "Inter",
                            size: 10
                        }
                    }
                },

                y: {
                    beginAtZero: true,

                    grid: {
                        color: "#f0f1f6",
                        drawTicks: false
                    },

                    border: {
                        display: false,
                        dash: [4, 4]
                    },

                    ticks: {
                        color: "#a0a4b2",
                        padding: 10,

                        font: {
                            family: "Inter",
                            size: 9
                        },

                        callback: (value) => `${value / 1000}k`
                    }
                }
            }
        }
    });
}


 // ==================================================
 // 4. BIỂU ĐỒ THỂ LOẠI TRUYỆN
 // ==================================================

const genreCanvas = $("#genreChart");
const genreLegend = $("#genreLegend");

const genreDataElement = document.getElementById("genre-chart-data");

let genreData = null;

if (genreDataElement) {
    try {
        genreData = JSON.parse(genreDataElement.textContent);
    } catch (error) {
        console.error("Không thể đọc dữ liệu biểu đồ thể loại:", error);
    }
}

const genreColors = [
    "#7968f8",
    "#53a5fb",
    "#ffae5c",
    "#d6d9e3"
];

if (
    genreCanvas &&
    typeof Chart !== "undefined" &&
    genreData &&
    Array.isArray(genreData.labels) &&
    Array.isArray(genreData.counts)
) {
    new Chart(genreCanvas, {
        type: "doughnut",

        data: {
            labels: genreData.labels,

            datasets: [
                {
                    data: genreData.counts,

                    backgroundColor: genreData.labels.map(
                        (_, index) =>
                            genreColors[index % genreColors.length]
                    ),

                    borderWidth: 0,
                    hoverOffset: 5
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "76%",

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: (context) => {
                            const index = context.dataIndex;
                            const count = context.parsed;
                            const percentage =
                                genreData.percentages?.[index] ?? 0;

                            return `${context.label}: ${
                                count.toLocaleString("vi-VN")
                            } lượt gán thể loại (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });

    // Tạo chú giải thể loại từ dữ liệu backend
    if (genreLegend) {
        genreLegend.replaceChildren();

        genreData.labels.forEach((name, index) => {
            const item = document.createElement("span");
            const dot = document.createElement("i");
            const label = document.createElement("span");
            const percentage = document.createElement("b");

            dot.className = "dot";
            dot.style.backgroundColor =
                genreColors[index % genreColors.length];

            label.textContent = name;

            percentage.textContent =
                `${genreData.percentages?.[index] ?? 0}%`;

            item.append(dot, label, percentage);
            genreLegend.appendChild(item);
        });
    }
}


// ==================================================
// 5. THAY ĐỔI KHOẢNG THỜI GIAN BIỂU ĐỒ
// ==================================================

const chartPeriod = $("#chartPeriod");

if (chartPeriod && readingChart) {
    chartPeriod.addEventListener("change", (event) => {
        const selectedPeriod = event.target.value;

        if (selectedPeriod === "30") {
            // Dữ liệu minh họa theo từng khoảng 5 ngày
            readingChart.data.labels = [
                "1-5",
                "6-10",
                "11-15",
                "16-20",
                "21-25",
                "26-30"
            ];

            readingChart.data.datasets[0].data = [
                112000,
                138000,
                129000,
                161000,
                177000,
                194000
            ];
        } else {
            // Dữ liệu minh họa theo các ngày trong tuần
            readingChart.data.labels = [
                "T2",
                "T3",
                "T4",
                "T5",
                "T6",
                "T7",
                "CN"
            ];

            readingChart.data.datasets[0].data = [
                18500,
                22400,
                19800,
                28600,
                25700,
                34800,
                31900
            ];
        }

        readingChart.update();
    });
}


// ==================================================
// 6. XUẤT BÁO CÁO CSV
// ==================================================

const exportButton = $("#exportBtn");

if (exportButton) {
    exportButton.addEventListener("click", () => {
        // Dữ liệu mẫu; có thể thay bằng dữ liệu từ backend
        const rows = [
            ["Chỉ số", "Giá trị"],
            ["Tổng số truyện", "2486"],
            ["Người dùng", "48291"],
            ["Lượt đọc hôm nay", "126840"],
            ["Chương chờ duyệt", "34"]
        ];

        // Chuyển dữ liệu thành CSV và hỗ trợ tiếng Việt
        const csv = "\uFEFF" + rows
            .map((row) => {
                return row
                    .map((value) => {
                        const escapedValue = String(value)
                            .replaceAll('"', '""');

                        return `"${escapedValue}"`;
                    })
                    .join(",");
            })
            .join("\r\n");

        const blob = new Blob(
            [csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");

        downloadLink.href = url;
        downloadLink.download = "manga-hub-report.csv";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        // Tránh thu hồi URL quá sớm khi trình duyệt đang tải file
        window.setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        toast("Đã xuất báo cáo CSV");
    });
}


// ==================================================
// 7. TÌM KIẾM TRUYỆN TRONG BẢNG
// ==================================================

const globalSearch = $("#globalSearch");

if (globalSearch) {
    globalSearch.addEventListener("input", (event) => {
        const query = event.target.value
            .trim()
            .toLocaleLowerCase("vi");

        const mangaRows = $$("#mangaTable tbody tr");

        // Nếu bảng không sử dụng tbody, lấy các dòng không phải tiêu đề
        const rows = mangaRows.length
            ? mangaRows
            : [...$$("#mangaTable tr")].filter((row) => {
                return !row.querySelector("th");
            });

        let visibleCount = 0;

        rows.forEach((row) => {
            const searchableText = [
                row.dataset.search || "",
                row.innerText || ""
            ]
                .join(" ")
                .toLocaleLowerCase("vi");

            const isVisible = searchableText.includes(query);

            row.hidden = !isVisible;

            if (isVisible) {
                visibleCount++;
            }
        });

        // Không hiển thị thông báo liên tục khi ô tìm kiếm trống
        if (query) {
            if (visibleCount > 0) {
                toast(`Tìm thấy ${visibleCount} truyện phù hợp`);
            } else {
                toast("Không tìm thấy truyện phù hợp");
            }
        }
    });
}


// ==================================================
// 8. SIDEBAR: ĐIỀU HƯỚNG VÀ ĐÁNH DẤU MENU
// ==================================================

const sidebar = $("#sidebar");
const mainArea = $(".main-area");
const menuToggle = $("#menuToggle");

const navLinks = $$(".nav-link[data-page]");

// Xác định menu đang active dựa trên URL hiện tại
const updateActiveLink = () => {
    const currentPath = window.location.pathname;

    navLinks.forEach((link) => {
        const linkUrl = new URL(link.href, window.location.origin);

        // So sánh đường dẫn, không so sánh query string hoặc hash
        const isCurrentPage =
            linkUrl.origin === window.location.origin &&
            linkUrl.pathname.replace(/\/+$/, "") ===
            currentPath.replace(/\/+$/, "");

        link.classList.toggle("active", isCurrentPage);
    });
};

updateActiveLink();

// Chỉ đóng sidebar trên mobile.
// Không gọi preventDefault(), vì cần giữ điều hướng mặc định của thẻ <a>.
navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        if (window.innerWidth <= 900 && sidebar) {
            sidebar.classList.remove("open");
        }
    });
});


// ==================================================
// 9. NÚT ĐÓNG / MỞ SIDEBAR
// ==================================================

if (sidebar && mainArea && menuToggle) {
    menuToggle.addEventListener("click", () => {
        if (window.innerWidth <= 900) {
            // Mobile: mở hoặc đóng sidebar
            sidebar.classList.toggle("open");

            const isOpen = sidebar.classList.contains("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Đóng menu" : "Mở menu"
            );
        } else {
            // Desktop: thu gọn hoặc mở rộng sidebar
            sidebar.classList.toggle("collapsed");
            mainArea.classList.toggle("sidebar-collapsed");

            const isCollapsed =
                sidebar.classList.contains("collapsed");

            menuToggle.setAttribute(
                "aria-expanded",
                String(!isCollapsed)
            );

            menuToggle.setAttribute(
                "aria-label",
                isCollapsed ? "Mở rộng menu" : "Thu gọn menu"
            );
        }
    });

    // Đồng bộ trạng thái khi thay đổi kích thước cửa sổ
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            sidebar.classList.remove("open");
        } else {
            sidebar.classList.remove("collapsed");
            mainArea.classList.remove("sidebar-collapsed");
        }
    });
}


// ==================================================
// 10. NÚT ĐI ĐẾN TRANG QUẢN LÝ TRUYỆN
// ==================================================

const viewMangaButton = $("#viewManga");

if (viewMangaButton) {
    viewMangaButton.addEventListener("click", () => {
        const mangaLink = [...navLinks].find((link) => {
            return link.dataset.page === "Quản lý truyện";
        });

        if (mangaLink) {
            // Điều hướng thật đến URL của mục Quản lý truyện
            window.location.href = mangaLink.href;
        } else {
            toast("Không tìm thấy liên kết Quản lý truyện");
        }
    });
}


// ==================================================
// 11. NÚT THÔNG BÁO
// ==================================================

const notificationButton = $(".notification-btn");

if (notificationButton) {
    notificationButton.addEventListener("click", () => {
        toast("Bạn không có thông báo mới.");
    });
}


// ==================================================
// 12. CÁC NÚT TÙY CHỌN
// ==================================================

$$(".more-btn").forEach((button) => {
    button.addEventListener("click", () => {
        toast("Menu tùy chọn mẫu");
    });
});

function updateCurrentDate() {
    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const now = new Date();

    const formattedDate = new Intl.DateTimeFormat("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).format(now);

    dateElement.textContent = formattedDate.toLocaleUpperCase("vi-VN");
}

updateCurrentDate();
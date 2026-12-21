
export const formatDate = (date: Date | string | null | undefined): string => {
    if (!date) {
        return "Chưa cập nhật";
    }

    return new Date(date).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
};

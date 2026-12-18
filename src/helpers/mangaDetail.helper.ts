
interface MangaDetailInput {
    title?: string | null;
    status?: string | null;
    publishedFrom?: Date | string | null;
    chapters?: number | string | null;
    imageUrl?: string | null;
    genres?: unknown;
    themes?: unknown;
}

const statusLabels: Record<string, string> = {
    "Publishing": "Đang phát hành",
    "Finished": "Đã hoàn thành",
    "On Hiatus": "Tạm ngừng phát hành",
    "Discontinued": "Đã ngừng phát hành",
    "Not yet published": "Chưa phát hành"
};

// Định dạng số
export const formatNumber = (value: unknown): string => {
    if (value === null || value === undefined || value === "") {
        return "Chưa cập nhật";
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? number.toLocaleString("vi-VN")
        : String(value);
};

// Định dạng ngày tháng
export const formatDate = (
    value: Date | string | null | undefined
): string => {
    if (!value) return "Chưa cập nhật";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Chưa cập nhật";
    }

    return date.toLocaleDateString("vi-VN");
};

// Chuẩn bị dữ liệu hiển thị chi tiết truyện
export const prepareMangaDetailData = (
    manga: MangaDetailInput | null | undefined
) => {
    const currentManga = manga ?? null;

    const mangaGenres = currentManga && Array.isArray(currentManga.genres)
        ? currentManga.genres
        : [];

    const mangaThemes = currentManga && Array.isArray(currentManga.themes)
        ? currentManga.themes
        : [];

    const displayStatus = currentManga
        ? (
            statusLabels[currentManga.status ?? ""]
            || currentManga.status
            || "Chưa cập nhật"
        )
        : "";

    const displayTitle = currentManga
        ? currentManga.title || "Chưa có tên truyện"
        : "";

    const publishedDate = currentManga
        ? formatDate(currentManga.publishedFrom)
        : "";

    const chapterCount = currentManga?.chapters;

    const hasChapterCount = chapterCount !== null
        && chapterCount !== undefined
        && chapterCount !== "";

    const chapterLabel = hasChapterCount
        ? formatNumber(chapterCount)
        : "Chưa cập nhật";

    const imageUrl = currentManga?.imageUrl
        || "/client/images/manga-placeholder.png";

    return {
        currentManga,
        mangaGenres,
        mangaThemes,
        displayStatus,
        displayTitle,
        publishedDate,
        chapterCount,
        hasChapterCount,
        chapterLabel,
        imageUrl
    };
};

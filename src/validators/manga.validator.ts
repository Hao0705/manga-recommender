
export const optionalInteger = (
    value: unknown,
    fieldName: string,
    min = 0
): number | null => {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < min) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    return parsed;
};

export const optionalBigInt = (
    value: unknown,
    fieldName: string
): bigint | null => {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const raw = String(value);

    if (!/^\d+$/.test(raw)) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    return BigInt(raw);
};

export const optionalDate = (
    value: unknown,
    fieldName: string
): Date | null => {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    const raw = String(value);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    const date = new Date(`${raw}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== raw
    ) {
        throw new Error(`${fieldName} không hợp lệ.`);
    }

    return date;
};

export const optionalText = (
    value: unknown
): string | null => {
    if (value === undefined || value === null) {
        return null;
    }

    const result = String(value).trim();
    return result === "" ? null : result;
};

const optionalIdArray = (
    value: unknown,
    fieldName: string
): bigint[] => {
    if (value == null || value === "") {
        return [];
    }

    const values = Array.isArray(value) ? value : [value];

    const ids = values.map((item) => {
        const id = String(item);

        if (!/^[1-9]\d*$/.test(id)) {
            throw new Error(
                `${fieldName} chứa ID không hợp lệ.`
            );
        }

        return BigInt(id);
    });

    return [...new Set(ids.map(String))].map(BigInt);
};

export const validateMangaInput = (body: any) => {
    const {
        title,
        titleJapanese,
        type,
        chapters,
        status,
        publishedFrom,
        publishedTo,
        score,
        rank,
        popularity,
        scoredBy,
        members,
        favorites,
        demographics,
        synopsis,
        imageUrl,
        authors,
        genreIds,
        themeIds,
    } = body;

    if (
        typeof title !== "string" || !title.trim() ||
        typeof authors !== "string" || !authors.trim() ||
        typeof imageUrl !== "string" || !imageUrl.trim()
    ) {
        throw new Error(
            "Tên truyện, tác giả và đường dẫn ảnh bìa là bắt buộc."
        );
    }

    const cleanImageUrl = imageUrl.trim();

    if (!/^https?:\/\/\S+$/i.test(cleanImageUrl)) {
        throw new Error("Đường dẫn ảnh bìa không hợp lệ.");
    }

    const parsedScore =
        score === "" || score == null ? null : Number(score);

    if (
        parsedScore !== null &&
        (!Number.isFinite(parsedScore) ||
            parsedScore < 0 ||
            parsedScore > 10)
    ) {
        throw new Error("Điểm đánh giá phải nằm trong khoảng 0–10.");
    }

    const from = optionalDate(publishedFrom, "Ngày bắt đầu xuất bản");
    const to = optionalDate(publishedTo, "Ngày kết thúc xuất bản");

    if (from && to && from.getTime() > to.getTime()) {
        throw new Error(
            "Ngày bắt đầu xuất bản không được sau ngày kết thúc xuất bản."
        );
    }

    return {
        title: title.trim(),
        titleJapanese: optionalText(titleJapanese),
        type: optionalText(type),
        chapters: optionalInteger(chapters, "Số chương"),
        status: optionalText(status),
        publishedFrom: from,
        publishedTo: to,
        score: parsedScore,
        rank: optionalInteger(rank, "Thứ hạng", 1),
        popularity: optionalInteger(popularity, "Mức độ phổ biến", 1),
        scoredBy: optionalBigInt(scoredBy, "Số lượt đánh giá"),
        members: optionalBigInt(members, "Số thành viên"),
        favorites: optionalBigInt(favorites, "Số lượt yêu thích"),
        demographics: optionalText(demographics),
        synopsis: optionalText(synopsis),
        imageUrl: cleanImageUrl,
        authors: authors.trim(),
        genreIds: optionalIdArray(genreIds, "Genre"),
        themeIds: optionalIdArray(themeIds, "Theme"),
    };
};

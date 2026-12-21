
export const genreTranslations: Record<string, string> = {
    "Action": "Hành động",
    "Adventure": "Phiêu lưu",
    "Avant Garde": "Tiên phong",
    "Award Winning": "Đạt giải thưởng",
    "Boys Love": "Đam mỹ",
    "Comedy": "Hài hước",
    "Drama": "Chính kịch",
    "Fantasy": "Giả tưởng",
    "Girls Love": "Bách hợp",
    "Gourmet": "Ẩm thực",
    "Hentai": "Nội dung người lớn",
    "Horror": "Kinh dị",
    "Mystery": "Bí ẩn",
    "Romance": "Lãng mạn",
    "Sci-Fi": "Khoa học viễn tưởng",
    "Slice of Life": "Đời thường",
    "Sports": "Thể thao",
    "Supernatural": "Siêu nhiên",
    "Suspense": "Hồi hộp"
};

export const translateGenre = (name: string): string => {
    return genreTranslations[name] ?? name;
};

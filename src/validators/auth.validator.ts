import { z } from "zod";

export const registerSchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, "Tên đăng nhập phải có ít nhất 3 ký tự.")
        .max(50, "Tên đăng nhập không được vượt quá 50 ký tự.")
        .regex(
            /^[a-zA-Z0-9_]+$/,
            "Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới."
        ),

    email: z
        .string()
        .trim()
        .email("Email không đúng định dạng.")
        .max(255, "Email không được vượt quá 255 ký tự.")
        .transform((value) => value.toLowerCase()),

    displayName: z
        .string()
        .trim()
        .max(100, "Tên hiển thị không được vượt quá 100 ký tự.")
        .optional()
        .or(z.literal("")),

    password: z
        .string()
        .min(8, "Mật khẩu phải có ít nhất 8 ký tự.")
        .max(72, "Mật khẩu không được vượt quá 72 byte.")
        .regex(/[a-zA-Z]/, "Mật khẩu phải chứa ít nhất một chữ cái.")
        .regex(/[0-9]/, "Mật khẩu phải chứa ít nhất một chữ số."),

    confirmPassword: z.string(),
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Mật khẩu xác nhận không khớp.",
        path: ["confirmPassword"],
    }
);

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    identifier: z
        .string()
        .trim()
        .min(1, "Vui lòng nhập email hoặc tên đăng nhập."),

    password: z
        .string()
        .min(1, "Vui lòng nhập mật khẩu."),

    rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;
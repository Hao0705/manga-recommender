declare global {
    namespace Express {
        interface User {
            id: number;
            username: string;
            email: string;
            displayName: string | null;
            roleId: bigint;
            isActive?: boolean;
        }
    }
}

export { };
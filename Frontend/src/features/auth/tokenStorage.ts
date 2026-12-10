import type { TokenResponse } from "./types";

export const tokenStorage = {
    get: (): string | null => localStorage.getItem("accessToken"),
    getRefresh: (): string | null => localStorage.getItem("refreshToken"),
    set: ({ accessToken, refreshToken }: Pick<TokenResponse, "accessToken" | "refreshToken">): void => {
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
    },
    clear: (): void => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
    },
};
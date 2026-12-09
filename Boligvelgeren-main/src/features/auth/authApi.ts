import { tokenStorage } from "./tokenStorage";
import type { TokenResponse, UserProfile } from "./types";

const API_URL: string = import.meta.env.VITE_API_URL || "http://localhost:8080";

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

interface RequestOptions {
    method?: string;
    body?: unknown;
    auth?: boolean;
}

async function request<T>(
    path: string,
    { method = "GET", body, auth = false }: RequestOptions = {}
): Promise<T> {
    const headers: Record<string, string> = {};
    if (body) headers["Content-Type"] = "application/json";
    if (auth) headers.Authorization = `Bearer ${tokenStorage.get()}`;

    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
        throw new ApiError(data?.message || `Feil (${res.status})`, res.status);
    }
    return data as T;
}

export const authApi = {
    login: (email: string, password: string) =>
        request<TokenResponse>("/auth/login", {
            method: "POST",
            body: { email, password },
        }),

           register: (name: string, email: string, password: string) =>
        request<unknown>("/auth/register", {
            method: "POST",
            body: { name, email, password },
        }),

    google: (idToken: string) =>
        request<TokenResponse>("/auth/google", {
            method: "POST",
            body: { idToken },
        }),

    logout: (refreshToken: string) =>
        request<null>("/auth/logout", {
            method: "POST",
            body: { refreshToken },
        }),

    me: () => request<UserProfile>("/profile/me", { auth: true }),
};
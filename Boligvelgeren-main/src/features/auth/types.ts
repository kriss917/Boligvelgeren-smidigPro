export interface TokenResponse {
    accessToken: string;
    refreshToken: string;
    tokenType: string;
    expiresInSeconds: number;
}

export interface UserProfile {
    name?: string;
    profilePictureUrl?: string | null;
    [key: string]: unknown;
}
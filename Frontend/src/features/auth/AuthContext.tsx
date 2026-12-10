import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import { authApi } from "./authApi";
import { tokenStorage } from "./tokenStorage";
import type { TokenResponse, UserProfile } from "./types";

interface AuthContextValue {
    user: UserProfile | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    loginWithGoogle: (idToken: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tokenStorage.get()) {
            setLoading(false);
            return;
        }
        authApi
            .me()
            .then(setUser)
            .catch(() => tokenStorage.clear())
            .finally(() => setLoading(false));
    }, []);

    async function finishLogin(tokens: TokenResponse) {
        tokenStorage.set(tokens);
        setUser(await authApi.me());
    }

    async function login(email: string, password: string) {
        await finishLogin(await authApi.login(email, password));
    }

    async function loginWithGoogle(idToken: string) {
        await finishLogin(await authApi.google(idToken));
    }

    async function logout() {
        const refresh = tokenStorage.getRefresh();
        try {
            if (refresh) await authApi.logout(refresh);
        } catch {
            /* logger ut lokalt uansett */
        }
        tokenStorage.clear();
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{ user, loading, login, loginWithGoogle, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth må brukes inni AuthProvider");
    return ctx;
}
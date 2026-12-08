import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { useAuth } from "./AuthContext";
import { ApiError } from "./authApi";

export default function LoginPage() {
    const { user, login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    if (user) return <Navigate to="/profil" replace />;

    function errorMessage(err: unknown): string {
        if (err instanceof ApiError && err.status === 401) {
            return "Feil e-post eller passord";
        }
        return err instanceof Error ? err.message : "Noe gikk galt";
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        try {
            await login(email, password);
            navigate("/profil");
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function handleGoogle(response: CredentialResponse) {
        setError("");
        if (!response.credential) {
            setError("Google-innlogging feilet");
            return;
        }
        try {
            await loginWithGoogle(response.credential);
            navigate("/profil");
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    return (
        <div style={{ maxWidth: 380, margin: "48px auto", padding: "0 16px" }}>
            <h1>Logg inn</h1>

            <form
                onSubmit={handleSubmit}
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
                <input
                    type="email"
                    placeholder="E-post"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Passord"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
                <button type="submit">Logg inn</button>
            </form>

            <p style={{ textAlign: "center" }}>eller</p>
            <GoogleLogin
                onSuccess={handleGoogle}
                onError={() => setError("Google-innlogging feilet")}
            />
        </div>
    );
}
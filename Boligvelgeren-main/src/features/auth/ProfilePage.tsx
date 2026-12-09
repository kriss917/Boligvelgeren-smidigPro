import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProfilePage() {
    const { user, loading, logout } = useAuth();

    if (loading) return <p>Laster...</p>;
    if (!user) return <Navigate to="/login" replace />;

    return (
        <div style={{ maxWidth: 600, margin: "48px auto", padding: "0 16px" }}>
            <h1>Min profil</h1>
            <pre>{JSON.stringify(user, null, 2)}</pre>
            <button onClick={logout}>Logg ut</button>
        </div>
    );
}
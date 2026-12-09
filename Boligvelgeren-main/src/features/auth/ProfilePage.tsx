import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { BackLink } from "../../components/BackLink";
import { Button } from "../../components/Button";
import { PageTitle } from "../../components/PageTitle";
import { useApp } from "../../state/context";
import { useAuth } from "./AuthContext";

/** Viser bare profilbilder fra https-adresser (se I5 i risikoanalysen) */
function tryggBildeUrl(url: unknown): string | null {
    return typeof url === "string" && url.startsWith("https://") ? url : null;
}

/** «Alexander Hagen» → «AH». Brukes når det ikke finnes profilbilde. */
function initialer(navn: string): string {
    const deler = navn.trim().split(/\s+/).filter(Boolean);
    if (deler.length === 0) return "?";
    const forste = deler[0][0];
    const siste = deler.length > 1 ? deler[deler.length - 1][0] : "";
    return (forste + siste).toUpperCase();
}

export default function ProfilePage() {
    const { user, loading, logout } = useAuth();
    const { visToast } = useApp();
    const navigate = useNavigate();
    const [loggerUt, setLoggerUt] = useState(false);

    if (loading) {
        return (
            <p role="status" className="py-16 text-center text-lg text-muted">
                Laster …
            </p>
        );
    }
    // Under utlogging skal vi til forsiden, ikke innloggingssiden
    if (!user) return loggerUt ? null : <Navigate to="/login" replace />;

    const navn = user.name ?? "";
    const email = typeof user.email === "string" ? user.email : "";
    const bilde = tryggBildeUrl(user.profilePictureUrl);

    async function handleLogout() {
        setLoggerUt(true);
        await logout();
        visToast("Du er logget ut");
        navigate("/", { replace: true });
    }

    return (
        <div className="mx-auto max-w-xl">
            <BackLink to="/">Alle boliger</BackLink>
            <PageTitle>Min profil</PageTitle>

            <section
                aria-label="Kontoen din"
                className="flex items-center gap-4 rounded-2xl border border-eier-lavender-tint bg-white p-6"
            >
                {bilde ? (
                    <img
                        src={bilde}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="size-16 shrink-0 rounded-full object-cover"
                    />
                ) : (
                    <span
                        aria-hidden
                        className="flex size-16 shrink-0 items-center justify-center rounded-full bg-eier-lavender-tint text-xl font-bold text-primary"
                    >
                        {initialer(navn)}
                    </span>
                )}
                <div className="min-w-0">
                    <p className="text-xl font-bold">{navn || "Uten navn"}</p>
                    {email && <p className="truncate text-ink-secondary">{email}</p>}
                </div>
            </section>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button to="/">Se alle boliger</Button>
                <Button
                    variant="secondary"
                    onClick={handleLogout}
                    disabled={loggerUt}
                    icon={<LogOut size={20} aria-hidden />}
                >
                    {loggerUt ? "Logger ut …" : "Logg ut"}
                </Button>
            </div>
        </div>
    );
}
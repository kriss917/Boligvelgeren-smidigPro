import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { BackLink } from "../../components/BackLink";
import { Button } from "../../components/Button";
import { PageTitle } from "../../components/PageTitle";
import { TextInput } from "../../components/TextInput";
import { useAuth } from "./AuthContext";
import { ApiError, authApi } from "./authApi";

interface Feil {
    name?: string;
    email?: string;
    password?: string;
}

// Samme krav som backenden: passord 8–72 tegn, navn maks 255 tegn
function valider(name: string, email: string, password: string): Feil {
    const feil: Feil = {};
    const e = email.trim();
    if (!name.trim()) feil.name = "Skriv inn navnet ditt";
    if (!e) feil.email = "Skriv inn e-postadressen din";
    else if (!/^\S+@\S+\.\S+$/.test(e)) feil.email = "Skriv en gyldig e-postadresse, for eksempel ola@eksempel.no";
    if (password.length < 8) feil.password = "Passordet må ha minst 8 tegn";
    else if (password.length > 72) feil.password = "Passordet kan ha høyst 72 tegn";
    return feil;
}

type Melding = { tekst: string; visLoggInn?: boolean };

function errorMessage(err: unknown): Melding {
    if (err instanceof ApiError) {
        if (err.status === 409) {
            return { tekst: "Det finnes allerede en konto med denne e-postadressen.", visLoggInn: true };
        }
        if (err.status === 400) return { tekst: "Sjekk at alle feltene er riktig fylt ut." };
        if (err.status === 429) return { tekst: "For mange forsøk. Vent litt og prøv igjen." };
        return { tekst: "Noe gikk galt. Prøv igjen." };
    }
    // fetch kaster TypeError når innloggingstjenesten ikke svarer eller CORS stopper kallet
    if (err instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(err.message)) {
        return { tekst: "Vi får ikke kontakt med innloggingen akkurat nå. Prøv igjen om litt." };
    }
    return { tekst: "Noe gikk galt. Prøv igjen." };
}

export default function RegisterPage() {
    const { user, login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [forsokt, setForsokt] = useState(false);
    const [error, setError] = useState<Melding | null>(null);
    const [sender, setSender] = useState(false);

    if (user) return <Navigate to="/profil" replace />;

    const feil = forsokt ? valider(name, email, password) : {};

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setForsokt(true);
        setError(null);
        const f = valider(name, email, password);
        if (f.name || f.email || f.password) {
            const forsteFeil = f.name ? "felt-navn" : f.email ? "felt-epost" : "felt-passord";
            document.getElementById(forsteFeil)?.querySelector("input")?.focus();
            return;
        }
        setSender(true);
        try {
            // Registrering gir ingen innloggingsnøkler, så vi logger inn etterpå
            await authApi.register(name.trim(), email.trim(), password);
            await login(email.trim(), password);
            navigate("/profil");
        } catch (err) {
            console.error(err); // viser den egentlige feilen i konsollen (F12)
            setError(errorMessage(err));
        } finally {
            setSender(false);
        }
    }

    async function handleGoogle(response: CredentialResponse) {
        setError(null);
        if (!response.credential) {
            setError({ tekst: "Registrering med Google feilet. Prøv igjen." });
            return;
        }
        try {
            // Samme endepunkt som innlogging: kontoen opprettes hvis den ikke finnes
            await loginWithGoogle(response.credential);
            navigate("/profil");
        } catch (err) {
            console.error(err); // viser den egentlige feilen i konsollen (F12)
            setError(errorMessage(err));
        }
    }

    return (
        <div className="mx-auto max-w-md">
            <BackLink />
            <PageTitle undertekst="Lag en konto med e-post og passord, eller med Google.">Registrer deg</PageTitle>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <div id="felt-navn">
                    <TextInput
                        label="Navn"
                        autoComplete="name"
                        placeholder="Ola Nordmann"
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        feil={feil.name}
                    />
                </div>
                <div id="felt-epost">
                    <TextInput
                        label="E-post"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="ola@eksempel.no"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        feil={feil.email}
                    />
                </div>
                <div id="felt-passord">
                    <TextInput
                        label="Passord (minst 8 tegn)"
                        type="password"
                        autoComplete="new-password"
                        maxLength={72}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        feil={feil.password}
                    />
                </div>

                {error && (
                    <div role="alert" className="rounded-2xl bg-eier-peach-light p-4 font-semibold text-danger">
                        <p>{error.tekst}</p>
                        {error.visLoggInn && (
                            <Link to="/login" className="mt-1 inline-flex min-h-11 items-center text-primary underline underline-offset-4">
                                Logg inn i stedet
                            </Link>
                        )}
                    </div>
                )}

                <Button type="submit" full disabled={sender}>
                    {sender ? "Registrerer …" : "Registrer deg"}
                </Button>
            </form>

            <div className="my-6 flex items-center gap-4 text-muted">
                <span aria-hidden className="h-px flex-1 bg-line" />
                eller
                <span aria-hidden className="h-px flex-1 bg-line" />
            </div>

            {/* Googles egen knapp: «Registrer deg med Google» */}
            <div className="flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogle}
                    onError={() => setError({ tekst: "Registrering med Google feilet. Prøv igjen." })}
                    shape="pill"
                    size="large"
                    text="signup_with"
                    width={340}
                />
            </div>

            <div className="mt-10 flex flex-col items-center gap-3 border-t border-line pt-8 text-center">
                <p className="text-lg font-semibold">Har du allerede konto?</p>
                <Button to="/login" variant="secondary" full>
                    Logg inn
                </Button>
            </div>
        </div>
    );
}
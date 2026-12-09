import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { BackLink } from "../../components/BackLink";
import { Button } from "../../components/Button";
import { InfoBox } from "../../components/InfoBox";
import { PageTitle } from "../../components/PageTitle";
import { TextInput } from "../../components/TextInput";
import { useAuth } from "./AuthContext";
import { ApiError } from "./authApi";

interface Feil {
    email?: string;
    password?: string;
}

function valider(email: string, password: string): Feil {
    const feil: Feil = {};
    const e = email.trim();
    if (!e) feil.email = "Skriv inn e-postadressen din";
    else if (!/^\S+@\S+\.\S+$/.test(e)) feil.email = "Skriv en gyldig e-postadresse, for eksempel ola@eksempel.no";
    if (!password) feil.password = "Skriv inn passordet ditt";
    return feil;
}

/** Norske feilmeldinger i stedet for teksten fra serveren */
function errorMessage(err: unknown): string {
    if (err instanceof ApiError) {
        if (err.status === 401) return "Feil e-post eller passord";
        if (err.status === 409) return "E-postadressen er allerede koblet til en annen Google-konto";
        if (err.status === 429) return "For mange forsøk. Vent litt og prøv igjen.";
        return "Noe gikk galt. Prøv igjen.";
    }
    // fetch kaster TypeError når innloggingstjenesten ikke svarer eller CORS stopper kallet
    if (err instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(err.message)) {
        return "Vi får ikke kontakt med innloggingen akkurat nå. Prøv igjen om litt.";
    }
    return "Noe gikk galt. Prøv igjen.";
}

export default function LoginPage() {
    const { user, login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [forsokt, setForsokt] = useState(false);
    const [error, setError] = useState("");
    const [sender, setSender] = useState(false);

    if (user) return <Navigate to="/profil" replace />;

    const feil = forsokt ? valider(email, password) : {};

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setForsokt(true);
        setError("");
        const f = valider(email, password);
        if (f.email || f.password) {
            document
                .getElementById(f.email ? "felt-epost" : "felt-passord")
                ?.querySelector("input")
                ?.focus();
            return;
        }
        setSender(true);
        try {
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
        setError("");
        if (!response.credential) {
            setError("Innlogging med Google feilet. Prøv igjen.");
            return;
        }
        try {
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
            <PageTitle undertekst="Bruk e-post og passord, eller Google-kontoen din.">Logg inn</PageTitle>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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
                        label="Passord"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        feil={feil.password}
                    />
                </div>

                {error && (
                    <p role="alert" className="rounded-2xl bg-eier-peach-light p-4 font-semibold text-danger">
                        {error}
                    </p>
                )}

                <Button type="submit" full disabled={sender}>
                    {sender ? "Logger inn …" : "Logg inn"}
                </Button>
            </form>

            <div className="my-6 flex items-center gap-4 text-muted">
                <span aria-hidden className="h-px flex-1 bg-line" />
                eller
                <span aria-hidden className="h-px flex-1 bg-line" />
            </div>

            {/* Googles egen knapp: «Logg på med Google» */}
            <div className="flex justify-center">
                <GoogleLogin
                    onSuccess={handleGoogle}
                    onError={() => setError("Innlogging med Google feilet. Prøv igjen.")}
                    shape="pill"
                    size="large"
                    text="signin_with"
                    width={340}
                />
            </div>

            <div className="mt-10 flex flex-col items-center gap-3 border-t border-line pt-8 text-center">
                <p className="text-lg font-semibold">Har du ikke konto?</p>
                <Button to="/registrer" variant="secondary" full>
                    Registrer deg
                </Button>
            </div>

            <div className="mt-8">
                <InfoBox>
                    <strong>Du trenger ingen innlogging</strong> for å se, velge og sammenligne boliger.
                </InfoBox>
            </div>
        </div>
    );
}
import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { getLoginOpts, getProfileOpts } from "@/queries/auth";
import type { TUserProfileResult } from "@/queries/type";
import { SitePage } from "@/components/site/SitePage";
import { ERROR_TEXT, TextField } from "@/components/site/Field";

export const Route = createFileRoute("/_public/iniciar-sesion")({
    component: LoginPage,
    head: () => ({
        meta: [
            { title: "Iniciar sesión | Sibra Inmobiliaria" },
            { name: "robots", content: "noindex" },
        ],
    }),
    beforeLoad: async ({ context }) => {
        let data: TUserProfileResult | null = null;
        try {
            data = await context.queryClient.fetchQuery(getProfileOpts);
        } catch {
            // Not signed in.
        }
        if (data !== null) {
            throw redirect({ to: "/panel" });
        }
    },
});

function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [touched, setTouched] = useState(false);
    const signIn = useMutation(getLoginOpts);
    const userOk = username.trim().length >= 2;
    const passOk = password.length >= 4;

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setTouched(true);
        if (!userOk || !passOk) return;
        signIn.mutate(
            { username: username.trim(), password },
            { onSuccess: (r) => r.success && router.history.push("/panel") },
        );
    };

    return (
        <SitePage hero={false}>
            <div className="grid min-h-[70vh] place-items-center px-5 py-16">
                <div className="w-full max-w-md rounded-[1.5rem] bg-white p-6 shadow-[var(--shadow-lift)] ring-1 ring-line/70 sm:p-8">
                    <span className="grid size-12 place-items-center rounded-2xl bg-sbr-blue-50 text-sbr-blue">
                        <LockKeyhole className="size-6" />
                    </span>
                    <h1 className="mt-5 text-3xl font-extrabold">Iniciar sesión</h1>
                    <p className="mt-1.5 text-ink-2">
                        Accede al panel de Sibra para continuar.
                    </p>
                    <form onSubmit={submit} noValidate className="mt-8 space-y-4">
                        <TextField
                            label="Usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            error={touched && !userOk && "Escribe tu nombre de usuario."}
                        />
                        <div className="relative">
                            <TextField
                                label="Contraseña"
                                type={show ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                className="[&_input]:pr-12"
                                error={touched && !passOk && "Escribe tu contraseña."}
                            />
                            <button
                                type="button"
                                onClick={() => setShow((v) => !v)}
                                aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                                aria-pressed={show}
                                className="pressable absolute right-1 top-[1.85rem] grid size-11 place-items-center rounded-full text-ink-3 hover:text-ink"
                            >
                                {show ? (
                                    <EyeOff className="size-5" />
                                ) : (
                                    <Eye className="size-5" />
                                )}
                            </button>
                        </div>
                        <button
                            type="submit"
                            disabled={signIn.isPending}
                            className="btn btn-primary mt-2 w-full disabled:opacity-60"
                        >
                            {signIn.isPending ? "Entrando…" : "Iniciar sesión"}
                        </button>
                        {(signIn.isError || (signIn.isSuccess && !signIn.data.success)) && (
                            <p
                                role="alert"
                                className={`text-center text-sm font-medium ${ERROR_TEXT}`}
                            >
                                {signIn.error?.message || "Usuario o contraseña incorrectos."}
                            </p>
                        )}
                    </form>
                </div>
            </div>
        </SitePage>
    );
}


"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginUser } from "@/features/auth/authThunk";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearAuthError } from "@/features/auth/authSlice";

const LoginPage = () => {
    const dispatch = useAppDispatch();
    const router = useRouter();

    const { isLoading, error } = useAppSelector((state) => state.auth);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            await dispatch(
                loginUser({ email, password })
            ).unwrap();

            router.push("/dashboard");
        } catch {
            // Error is already stored in Redux state.
        }
    };

    useEffect(() => {
        dispatch(clearAuthError());
    }, [dispatch]);

    return (
        <main className="flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-8">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold">
                        OptionLens
                    </h1>
                    <p className="mt-2 text-sm text-zinc-400">
                        Sign in to your account
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => {setEmail(event.target.value); dispatch(clearAuthError());}}
                            placeholder="you@example.com"
                            required
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium"
                        >
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(event) => {setPassword(event.target.value); dispatch(clearAuthError());}}
                            placeholder="Enter your password"
                            required
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-blue-600 py-3 font-medium transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isLoading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-zinc-400">
                    Don't have an account?{" "}
                    <Link
                        href="/signup"
                        className="font-medium text-blue-400 hover:text-blue-300"
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </main>
    );
};

export default LoginPage;

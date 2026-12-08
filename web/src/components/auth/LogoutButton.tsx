
"use client";

import { useRouter } from "next/navigation";
import { logoutUser } from "@/features/auth/authThunk";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

const LogoutButton = () => {
    const dispatch = useAppDispatch();
    const router = useRouter();

    const isLoading = useAppSelector((state) => state.auth.isLoading);

    const handleLogout = async () => {
        try {
            await dispatch(logoutUser()).unwrap();
            router.replace("/login");
        } catch {
            // Redux state contains the logout error.
        }
    };

    return (
        <button
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium transition hover:bg-zinc-800 disabled:opacity-50"
        >
            {isLoading ? "Logging out..." : "Logout"}
        </button>
    );
};

export default LogoutButton;

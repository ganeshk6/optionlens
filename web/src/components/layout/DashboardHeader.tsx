
"use client";

import { useAppSelector } from "@/store/hooks";
import LogoutButton from "@/components/auth/LogoutButton";

interface DashboardHeaderProps {
    title: string;
    description?: string;
}

const DashboardHeader = ({
    title,
    description,
}: DashboardHeaderProps) => {
    const user = useAppSelector((state) => state.auth.user);

    return (
        <header className="flex flex-col gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {title}
                </h1>

                {description && (
                    <p className="mt-2 text-sm text-zinc-400">
                        {description}
                    </p>
                )}
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="min-w-0">
                    <p className="text-xs text-zinc-500">
                        Welcome back
                    </p>
                    <p className="truncate text-sm font-medium text-white">
                        {user?.name || "User"}
                    </p>
                </div>

                <LogoutButton />
            </div>
        </header>
    );
};

export default DashboardHeader;


"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import Sidebar from "@/components/layout/Sidebar";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
    const router = useRouter();

    const { isAuthenticated, isInitialized } = useAppSelector(
        (state) => state.auth
    );

    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace("/login");
        }
    }, [isAuthenticated, isInitialized, router]);

    if (!isInitialized || !isAuthenticated) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-zinc-400">
                    Checking authentication...
                </p>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-zinc-950">
            <Sidebar />

            <main className="min-w-0 flex-1">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;

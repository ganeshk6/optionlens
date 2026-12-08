"use client"
import { useAppSelector } from "@/store/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
    const router = useRouter();
    const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);

    useEffect(()=>{
        if(!isInitialized) return;
        if(isAuthenticated){
            router.replace("/dashboard");
        }else{
            router.replace("/login");
        }
    }, [isAuthenticated, isInitialized, router])
    return (
        <main className="flex min-h-screen items-center justify-center">
            <p className="text-zinc-400">
                Checking authentication...
            </p>
        </main>
    );
}

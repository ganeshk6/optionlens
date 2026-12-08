import type { Metadata } from "next";
import StoreProvider from "@/store/provider";
import AuthInitializer from "@/components/auth/AuthInitializer";
import "./globals.css";

export const metadata: Metadata = {
    title: {
        default: "OptionLens",
        template: "%s | OptionLens",
    },
    description: "Analyze options strategies with real-time pricing, Greeks, and payoff visualization.",
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode;}>) {
    return (
        <html lang="en">
            <body className="min-h-screen flex flex-col">
                <StoreProvider>
                    <AuthInitializer />
                    {children}
                </StoreProvider>
            </body>
        </html>
    );
}
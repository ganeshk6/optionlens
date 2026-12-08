
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ChartCandlestick,
    Layers,
    ChartNoAxesCombined,
    PanelLeftClose,
    PanelLeftOpen,
    Menu,
    X,
} from "lucide-react";

const navigation = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Option Chain",
        href: "/option-chain",
        icon: ChartCandlestick,
    },
    {
        name: "Strategies",
        href: "/strategies",
        icon: Layers,
    },
    {
        name: "Analysis",
        href: "/analysis",
        icon: ChartNoAxesCombined,
    },
];

interface NavigationLinksProps {
    pathname: string;
    collapsed?: boolean;
    onNavigate?: () => void;
}

const NavigationLinks = ({
    pathname,
    collapsed = false,
    onNavigate,
}: NavigationLinksProps) => {
    return (
        <nav className="flex-1 space-y-2">
            {!collapsed && (
                <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Workspace
                </p>
            )}

            {navigation.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.name : undefined}
                        onClick={onNavigate}
                        className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                            isActive
                                ? "bg-blue-600/10 text-blue-400"
                                : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                        } ${collapsed ? "justify-center" : ""}`}
                    >
                        <Icon size={20} strokeWidth={1.8} />

                        {!collapsed && <span>{item.name}</span>}
                    </Link>
                );
            })}
        </nav>
    );
};

const Sidebar = () => {
    const pathname = usePathname();

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    return (
        <>
            {/* Mobile menu button */}
            <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="fixed left-4 top-4 z-40 rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-white shadow-lg md:hidden"
            >
                <Menu size={21} />
            </button>

            {/* Mobile backdrop */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
                />
            )}

            {/* Mobile sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-zinc-800 bg-zinc-950 p-5 transition-transform duration-300 md:hidden ${
                    mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                }`}
            >
                <div className="mb-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Option<span className="text-blue-500">Lens</span>
                        </h1>
                        <p className="mt-1 text-xs text-zinc-500">
                            Options Strategy Analyzer
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close sidebar"
                        className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>

                <NavigationLinks
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                />

                <div className="border-t border-zinc-800 pt-4">
                    <p className="text-xs text-zinc-500">
                        OptionLens v1.0
                    </p>
                </div>
            </aside>

            {/* Desktop sidebar */}
            <aside
                className={`sticky top-0 hidden h-screen shrink-0 flex-col self-start border-r border-zinc-800 bg-zinc-950 p-4 transition-[width] duration-300 md:flex ${
                    collapsed ? "w-20" : "w-64"
                }`}
            >
                <div className={`mb-10 flex items-center ${collapsed ? "justify-center" : "justify-between"}`}>
                    {!collapsed && (
                        <div>
                            <h1 className="text-2xl font-bold">
                                Option<span className="text-blue-500">Lens</span>
                            </h1>
                            <p className="mt-1 text-xs text-zinc-500">
                                Options Strategy Analyzer
                            </p>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        aria-label={
                            collapsed ? "Expand sidebar" : "Collapse sidebar"
                        }
                        title={
                            collapsed ? "Expand sidebar" : "Collapse sidebar"
                        }
                        className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                    >
                        {collapsed ? (
                            <PanelLeftOpen size={20} />
                        ) : (
                            <PanelLeftClose size={20} />
                        )}
                    </button>
                </div>

                <NavigationLinks
                    pathname={pathname}
                    collapsed={collapsed}
                />

                <div className="border-t border-zinc-800 pt-4">
                    {!collapsed && (
                        <p className="text-xs text-zinc-500">
                            OptionLens v1.0
                        </p>
                    )}
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
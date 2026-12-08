
"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "./index";

interface StoreProviderProps {
    children: React.ReactNode;
}

const StoreProvider = ({ children }: StoreProviderProps) => {
    const [store, setStore] = useState<AppStore | null>(null);

    useEffect(() => {
        setStore(makeStore());
    }, []);

    if (!store) {
        return null;
    }

    return <Provider store={store}>{children}</Provider>;
};

export default StoreProvider;

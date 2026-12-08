
"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/store/hooks";
import { getCurrentUser } from "@/features/auth/authThunk";

const AuthInitializer = () => {
    const dispatch = useAppDispatch();
    const hasChecked = useRef(false);

    useEffect(() => {
        if (hasChecked.current) return;

        hasChecked.current = true;
        dispatch(getCurrentUser());
    }, [dispatch]);

    return null;
};

export default AuthInitializer;

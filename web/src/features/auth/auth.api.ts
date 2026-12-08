import api from "@/lib/axios";
import type { LoginPayload, SignupPayload } from "./auth.types";

export const signupApi = async (payload: SignupPayload) => {
    const response = await api.post("/auth/signup", payload);
    return response.data
}

export const loginApi = async (payload: LoginPayload) => {
    const response = await api.post("/auth/login", payload);
    return response.data
}

export const getMeApi = async () => {
    const response = await api.get("/auth/me");
    return response.data
}

export const logoutApi = async () => {
    const response = await api.post("/auth/logout");
    return response.data;
};
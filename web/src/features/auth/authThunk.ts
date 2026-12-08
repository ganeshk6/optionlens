import { createAsyncThunk } from "@reduxjs/toolkit";
import type { AuthApiResponse, LoginPayload, SignupPayload, User } from "./auth.types";
import { getMeApi, loginApi, logoutApi, signupApi } from "./auth.api";
import axios from "axios";

const getErrorMessage = (error: unknown): string => {
    if(axios.isAxiosError(error)){
        return (
            error.response?.data?.message ||
            "Something went wrong. Please try again."
        );
    }
    return "Something went wrong. Please try again.";
}

export const signupUser = createAsyncThunk<User, SignupPayload, {rejectValue: string}>(
    "auth/signup", async (payload, { rejectWithValue }) => {
        try{
            const response: AuthApiResponse = await signupApi(payload);
            return response.data.user;
        }catch(error){
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const loginUser = createAsyncThunk<User, LoginPayload, {rejectValue: string}>(
    "auth/login", async (payload, { rejectWithValue }) => {
        try{
            const response: AuthApiResponse = await loginApi(payload);
            return response.data.user;
        }catch(error){
            return rejectWithValue(getErrorMessage(error));
        }
    }
)

export const getCurrentUser = createAsyncThunk<User, void, { rejectValue: string}>(
    "auth/getMe", async (_, { rejectWithValue }) => {
        try{
            const response: AuthApiResponse = await getMeApi();
            return response.data.user;
        }catch(error){
            return rejectWithValue(getErrorMessage(error));
        }
    }
)

export const logoutUser = createAsyncThunk<void, void, {rejectValue: string}>(
    "auth/logout", async (_, { rejectWithValue }) => {
        try{
            await logoutApi();
        }catch(error){
            return rejectWithValue(getErrorMessage(error));
        }
    }
)
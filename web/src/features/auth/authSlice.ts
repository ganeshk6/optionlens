import { createSlice } from "@reduxjs/toolkit";
import type {AuthState} from "./auth.types";
import { getCurrentUser, loginUser, logoutUser, signupUser } from "./authThunk";

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: false,
    error: null
}

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        clearAuthError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(signupUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(signupUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isInitialized = true;
                state.user = action.payload;
                state.isAuthenticated = true;
            })
            .addCase(signupUser.rejected, (state, action)=>{
                state.isLoading = false;
                state.isInitialized = true;
                state.error = action.payload ?? "Signup failed";
            })

            .addCase(loginUser.pending, (state)=>{
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action)=>{
                state.isLoading = false;
                state.isInitialized = true;
                state.user = action.payload;
                state.isAuthenticated = true;
            })
            .addCase(loginUser.rejected, (state, action)=>{
                state.isLoading = false;
                state.isInitialized = true;
                state.error = action.payload ?? "Login failed";
            })

            .addCase(getCurrentUser.pending, (state)=>{
                state.isLoading = true
            })
            .addCase(getCurrentUser.fulfilled, (state, action)=>{
                state.isLoading = false;
                state.isInitialized = true;
                state.user = action.payload;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(getCurrentUser.rejected, (state) => {
                state.isLoading = false;
                state.isInitialized = true;
                state.user = null;
                state.isAuthenticated = false;
            })

            .addCase(logoutUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.isLoading = false;
                state.user = null;
                state.isAuthenticated = false;
            })
            .addCase(logoutUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload ?? "Logout failed";
            });
    }
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
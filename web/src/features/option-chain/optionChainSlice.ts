
import { createSlice } from "@reduxjs/toolkit";

import {
    getOptionChain,
    uploadOptionChain,
} from "./optionChainThunk";

import type {
    OptionChainListResponse,
    OptionChainUploadResponse,
} from "./optionChain.api";

interface OptionChainState {
    isUploading: boolean;
    isFetching: boolean;
    uploadResult: OptionChainUploadResponse["data"] | null;
    allOptionChains: OptionChainListResponse["data"];
    optionChains: OptionChainListResponse["data"];
    error: string | null;
    hasFetched: boolean;
}

const initialState: OptionChainState = {
    isUploading: false,
    isFetching: false,
    uploadResult: null,
    allOptionChains: [],
    optionChains: [],
    error: null,
    hasFetched: false,
};

const optionChainSlice = createSlice({
    name: "optionChain",
    initialState,
    reducers: {
        clearUploadResult: (state) => {
            state.uploadResult = null;
        },
        clearUploadError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(uploadOptionChain.pending, (state) => {
                state.isUploading = true;
                state.error = null;
                state.uploadResult = null;
            })
            .addCase(uploadOptionChain.fulfilled, (state, action) => {
                state.isUploading = false;
                state.uploadResult = action.payload.data;
            })
            .addCase(uploadOptionChain.rejected, (state, action) => {
                state.isUploading = false;
                state.error =
                    action.payload ??
                    action.error.message ??
                    "Failed to upload option chain.";
            })

            .addCase(getOptionChain.pending, (state) => {
                state.isFetching = true;
                state.error = null;
            })
            .addCase(getOptionChain.fulfilled, (state, action) => {
                state.isFetching = false;
                state.hasFetched = true;
                state.optionChains = action.payload.data;
                if (
                    !action.meta.arg?.underlying &&
                    !action.meta.arg?.expiry
                ) {
                    state.allOptionChains = action.payload.data;
                }
            })
            .addCase(getOptionChain.rejected, (state, action) => {
                state.isFetching = false
                state.error =
                    action.payload ??
                    action.error.message ??
                    "Failed to fetch option chains.";
            });
    },
});

export const { clearUploadResult, clearUploadError } =optionChainSlice.actions;

export default optionChainSlice.reducer;

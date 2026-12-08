
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

import {
    uploadOptionChainApi,
    getOptionChainApi,
    type OptionChainUploadPayload,
    type OptionChainUploadResponse,
    type OptionChainListResponse,
    type GetOptionChainParams,
} from "./optionChain.api";

const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        return (
            error.response?.data?.message ||
            "Failed to upload option chain."
        );
    }

    return "Something went wrong. Please try again.";
};

export const uploadOptionChain = createAsyncThunk<
    OptionChainUploadResponse,
    OptionChainUploadPayload,
    { rejectValue: string }
>(
    "optionChain/upload",
    async (payload, { rejectWithValue }) => {
        try {
            const response = await uploadOptionChainApi(payload);

            return response;
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const getOptionChain = createAsyncThunk<
    OptionChainListResponse,
    GetOptionChainParams | undefined,
    { rejectValue: string }
>(
    "optionChain/getAll",
    async (params, { rejectWithValue }) => {
        try {
            return await getOptionChainApi(params);
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);
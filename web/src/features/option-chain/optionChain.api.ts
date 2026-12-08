import api from "@/lib/axios";

export interface OptionContract {
    symbol: string;
    strike: number;
    type: "CE" | "PE";
    ltp?: number;
    bid?: number;
    ask?: number;
    oi?: number;
}

// Option Chain Snapshot
export interface OptionChainSnapshot {
    _id: string;
    underlying: string;
    expiry: string;
    spotPrice: number;
    lotSize: number;
    snapshotAt: string;
    uploadedBy: number;
    contracts: OptionContract[];
    createdAt: string;
    updatedAt: string;
}

// GET API
export interface GetOptionChainParams {
    underlying?: string;
    expiry?: string;
}

export interface OptionChainListResponse {
    success: boolean;
    message: string;
    data: OptionChainSnapshot[];
}

// UPLOAD API
export interface OptionChainUploadPayload {
    file: File;
    underlying: string;
    expiry: string;
    spotPrice: number;
    lotSize: number;
    snapshotAt: string;
}

export interface OptionChainUploadResponse {
    success: boolean;
    message: string;
    data: {
        snapshotId: string;
        underlying: string;
        totalRows: number;
        successfulRows: number;
        failedRows: number;
        errors: {
            row: number;
            errors: string[];
        }[];
    };
}

// Get Option Chain
export const getOptionChainApi = async (
    params?: GetOptionChainParams
): Promise<OptionChainListResponse> => {
    const response = await api.get<OptionChainListResponse>(
        "/option-chain",
        { params }
    );

    return response.data;
};

export const uploadOptionChainApi = async (
    payload: OptionChainUploadPayload
): Promise<OptionChainUploadResponse> => {
    const formData = new FormData();

    formData.append("file", payload.file);
    formData.append("underlying", payload.underlying);
    formData.append("expiry", payload.expiry);
    formData.append("spotPrice", String(payload.spotPrice));
    formData.append("lotSize", String(payload.lotSize));
    formData.append("snapshotAt", payload.snapshotAt);

    const response = await api.post<OptionChainUploadResponse>(
        "/option-chain/upload",
        formData
    );

    return response.data;
};

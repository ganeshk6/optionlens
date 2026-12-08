import { parse } from "csv-parse/sync";
import {
    optionContractSchema,
    type OptionContractInput,
} from "./optionChain.validation.js";
import OptionChainSnapshot from "./optionChain.model.js";
import type { OptionChainMetadataInput } from "./optionChain.validation.js";
import { AppError } from "../../utils/AppError.js";

interface CsvRow {
    symbol?: string;
    expiry?: string;
    strike?: string;
    type?: string;
    ltp?: string;
    bid?: string;
    ask?: string;
    oi?: string;
}

const REQUIRED_HEADERS = [
    "symbol",
    "expiry",
    "strike",
    "type",
    "ltp",
    "bid",
    "ask",
    "oi",
];

export const parseOptionChainCsv = (fileBuffer: Buffer) => {
    const csvContent = fileBuffer.toString("utf-8");

    let records: CsvRow[];

    try {
        records = parse(csvContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true,
        }) as CsvRow[];
    } catch {
        throw new AppError("Invalid CSV file format", 400);
    }

    if (records.length === 0) {
        throw new AppError("CSV file is empty", 400);
    }

    const headers = Object.keys(records[0] ?? {});

    const missingHeaders = REQUIRED_HEADERS.filter(
        (header) => !headers.includes(header)
    );

    if (missingHeaders.length > 0) {
        throw new AppError(
            `Missing CSV columns: ${missingHeaders.join(", ")}`,
            400
        );
    }

    const validRows: OptionContractInput[] = [];
    const validRowsWithRowNumbers: {
        contract: OptionContractInput;
        rowNumber: number;
    }[] = [];

    const failedRows: {
        row: number;
        errors: string[];
    }[] = [];

    const seenContracts = new Set<string>();

    records.forEach((record, index) => {
        const rowNumber = index + 2;

        const validation = optionContractSchema.safeParse(record);

        if (!validation.success) {
            failedRows.push({
                row: rowNumber,
                errors: validation.error.issues.map(
                    (issue) => issue.message
                ),
            });
            return;
        }

        const contract = validation.data;
        const duplicateKey = `${contract.symbol}-${contract.strike}-${contract.type}`;

        if (seenContracts.has(duplicateKey)) {
            failedRows.push({
                row: rowNumber,
                errors: [
                    `Duplicate contract: ${contract.strike} ${contract.type}`,
                ],
            });
            return;
        }

        seenContracts.add(duplicateKey);
        validRows.push(contract);

        validRowsWithRowNumbers.push({
            contract,
            rowNumber,
        });
    });

    return {
        totalRows: records.length,
        validRows,
        validRowsWithRowNumbers,
        failedRows,
    };
};


export const uploadOptionChain = async (
    fileBuffer: Buffer,
    metadata: OptionChainMetadataInput,
    uploadedBy: number
) => {
    const {
        validRowsWithRowNumbers,
        failedRows,
        totalRows,
    } = parseOptionChainCsv(fileBuffer);

    const acceptedRows: OptionContractInput[] = [];
    const rowErrors = [...failedRows];

    validRowsWithRowNumbers.forEach(({ contract, rowNumber }) => {
        const contractExpiry = new Date(contract.expiry);
        const metadataExpiry = new Date(metadata.expiry);

        if (
            Number.isNaN(contractExpiry.getTime()) ||
            contractExpiry.toISOString().slice(0, 10) !==
                metadataExpiry.toISOString().slice(0, 10)
        ) {
            rowErrors.push({
                row: rowNumber,
                errors: [
                    "Contract expiry does not match snapshot expiry",
                ],
            });
            return;
        }

        acceptedRows.push(contract);
    });

    if (acceptedRows.length === 0) {
        throw new AppError("No valid contracts found in CSV", 400);
    }

    const snapshot = await OptionChainSnapshot.create({
        underlying: metadata.underlying,
        expiry: metadata.expiry,
        spotPrice: metadata.spotPrice,
        lotSize: metadata.lotSize,
        snapshotAt: metadata.snapshotAt,
        uploadedBy,
        contracts: acceptedRows.map((contract) => ({
            symbol: contract.symbol,
            strike: contract.strike,
            type: contract.type,
            ltp: contract.ltp,
            bid: contract.bid,
            ask: contract.ask,
            oi: contract.oi,
        })),
    });

    return {
        snapshotId: snapshot._id,
        underlying: snapshot.underlying,
        totalRows,
        successfulRows: acceptedRows.length,
        failedRows: rowErrors.length,
        errors: rowErrors,
    };
};

export const getOptionChainSnapshots = async (
    uploadedBy: number,
    underlying?: string,
    expiry?: Date
) => {
    const filter: {
        uploadedBy: number;
        underlying?: string;
        expiry?: Date;
    } = {
        uploadedBy,
    };

    if (underlying) {
        filter.underlying = underlying.toUpperCase();
    }

    if (expiry) {
        filter.expiry = expiry;
    }

    const snapshots = await OptionChainSnapshot.find(filter)
        .sort({ snapshotAt: -1 })
        .limit(20)
        .lean();

    return snapshots;
};

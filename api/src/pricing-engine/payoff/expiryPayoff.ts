import type { PayoffLeg } from "../types/payoff.types.js";

export const calculateExpiryPayoff = (
    legs: PayoffLeg[],
    underlyingPrice: number
): number => {
    if (!Number.isFinite(underlyingPrice) || underlyingPrice < 0) {
        throw new Error("Invalid underlying price");
    }

    return legs.reduce((totalPnL, leg) => {
        const {
            optionType,
            side,
            strike,
            lots,
            lotSize,
            entryPrice,
        } = leg;

        if (
            !Number.isFinite(strike) ||
            !Number.isFinite(lots) ||
            !Number.isFinite(lotSize) ||
            !Number.isFinite(entryPrice) ||
            strike <= 0 ||
            lots <= 0 ||
            lotSize <= 0 ||
            entryPrice < 0
        ) {
            throw new Error("Invalid payoff leg values");
        }

        // Calculate intrinsic value at expiry.
        const intrinsicValue =
            optionType === "CALL"
                ? Math.max(underlyingPrice - strike, 0)
                : Math.max(strike - underlyingPrice, 0);

        // Total quantity = number of lots × exchange lot size.
        const quantity = lots * lotSize;

        // BUY earns intrinsic value but pays premium.
        // SELL receives premium but pays intrinsic value.
        const legPnL =
            side === "BUY"
                ? (intrinsicValue - entryPrice) * quantity
                : (entryPrice - intrinsicValue) * quantity;

        return totalPnL + legPnL;
    }, 0);
};